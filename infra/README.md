# DevOps TCG Infrastructure

Terraform provisions a one-time remote-state backend and two production
static-site stacks: the TCG (`envs/prod`, `tcg.nghuy.link`) and DevOps City
(`envs/city-prod`, `city.nghuy.link`). Both read the existing public
`nghuy.link.` Route 53 zone; neither owns the zone.

## Layout

```text
infra/
├── bootstrap/          # Versioned S3 state bucket and DynamoDB lock table
├── envs/prod/          # TCG: providers, modules, DNS aliases, and outputs
├── envs/city-prod/     # DevOps City: the same modules, its own state key
└── modules/
    ├── domain/         # Existing-zone lookup, us-east-1 ACM, DNS validation
    └── frontend/       # Private S3, CloudFront OAC, caching, security headers
```

## Prerequisites

- Terraform 1.7 or newer
- AWS CLI credentials with permission to manage the documented resources
- A public Route 53 hosted zone named `nghuy.link.` in the deployment account
- Globally unique state and site bucket names

## Bootstrap Remote State

Create the backend once. Replace the example account suffix with the deployment
AWS account ID:

```bash
terraform -chdir=infra/bootstrap init
terraform -chdir=infra/bootstrap apply \
  -var="region=ap-southeast-1" \
  -var="state_bucket_name=devops-tcg-tfstate-123456789012"
```

Read the backend values:

```bash
terraform -chdir=infra/bootstrap output -raw state_bucket_name
terraform -chdir=infra/bootstrap output -raw lock_table_name
```

The bootstrap bucket is private, AES256 encrypted, and versioned. The lock table
uses on-demand billing and the `LockID` partition key.

## Initialize and Plan Production

```bash
terraform -chdir=infra/envs/prod init -reconfigure \
  -backend-config="bucket=devops-tcg-tfstate-123456789012" \
  -backend-config="region=ap-southeast-1" \
  -backend-config="dynamodb_table=devops-tcg-tf-locks"

terraform -chdir=infra/envs/prod plan \
  -var="region=ap-southeast-1" \
  -var="site_bucket_name=devops-tcg-prod-site-123456789012" \
  -var="route53_zone_name=nghuy.link" \
  -var="site_domain=tcg.nghuy.link"
```

DevOps City has its own root and state key. Use the same backend values, and
the city's bucket and domain:

```bash
terraform -chdir=infra/envs/city-prod init -reconfigure \
  -backend-config="bucket=devops-tcg-tfstate-123456789012" \
  -backend-config="region=ap-southeast-1" \
  -backend-config="dynamodb_table=devops-tcg-tf-locks"

terraform -chdir=infra/envs/city-prod plan \
  -var="region=ap-southeast-1" \
  -var="site_bucket_name=devops-city-prod-site-123456789012" \
  -var="route53_zone_name=nghuy.link" \
  -var="site_domain=city.nghuy.link"
```

Review the plan before applying it. ACM certificates for CloudFront are always
created in `us-east-1`; the private site bucket is created in the supplied
`AWS_REGION`.

## Outputs

The production root exports:

- `site_bucket_name`
- `distribution_id`
- `distribution_domain`
- `certificate_arn`
- `site_url`

GitHub Actions consumes the bucket, distribution ID, and site URL during
deployment.

## Local Quality Checks

```bash
terraform fmt -check -recursive infra
terraform -chdir=infra/bootstrap init -backend=false
terraform -chdir=infra/bootstrap validate
terraform -chdir=infra/bootstrap test
terraform -chdir=infra/modules/frontend init -backend=false
terraform -chdir=infra/modules/frontend test
terraform -chdir=infra/modules/domain init -backend=false
terraform -chdir=infra/modules/domain test
terraform -chdir=infra/envs/prod init -backend=false
terraform -chdir=infra/envs/prod validate
terraform -chdir=infra/envs/city-prod init -backend=false
terraform -chdir=infra/envs/city-prod validate
terraform -chdir=infra/envs/city-prod test
tflint --chdir=infra --recursive
uvx checkov -d infra --quiet
```

Checkov exceptions are scoped to individual resources and explain where an
enterprise control conflicts with the approved single-origin, single-region,
read-only architecture.

## GitHub Configuration

The workflows require secrets `AWS_PLAN_ROLE_ARN` and `AWS_DEPLOY_ROLE_ARN`,
plus variables `AWS_REGION`, `STATE_BUCKET_NAME`, `LOCK_TABLE_NAME`,
`SITE_BUCKET_NAME`, `ROUTE53_ZONE_NAME`, and `SITE_DOMAIN`.

Use a read-only plan role and a least-privilege deploy role. Do not configure
long-lived AWS access keys.

### DevOps City

`deploy-city.yml` deploys `infra/envs/city-prod` with the same roles,
secrets, state bucket and lock table, and two more repository variables:

- `CITY_SITE_BUCKET_NAME`: the city's site bucket,
  `devops-city-prod-site-<account-id>`.
- `CITY_SITE_DOMAIN`: `city.nghuy.link`.

The roles live outside this repository (`devops-tcg-github-deploy` and
`devops-tcg-github-plan`, one inline policy each). The city needs from the
deploy role:

- **S3:** the city site bucket and its objects, beside the TCG bucket in the
  `SiteBucketManagement` and `SiteObjects` statements (applied 2026-12-16).
- **CloudFront Functions:** the city's `directory_index` function. The deploy
  role's `CityDirectoryIndexFunction` statement allows Create, Describe, Get,
  Update, Publish and Delete on `function/devops-city-prod-*`, and the plan
  role's `CityDirectoryIndexFunctionRead` allows `DescribeFunction`, which its
  `Get*`/`List*` grant does not cover (applied 2026-12-16).
- **State:** the key `city-prod/terraform.tfstate`. Already covered: both roles
  hold the whole state bucket.
- **CloudFront and ACM (us-east-1):** distributions, origin access controls,
  response-headers policies, invalidations and certificates. Already
  covered:
  both are granted on every resource. The roles cannot delete a certificate
  except the city's own: the deploy role's `CityCertificateDelete` statement
  lets a city domain change replace the city's certificate, and the tag
  condition keeps the TCG's undeletable (applied 2026-12-19; the policy
  simulator allows the city's certificate and denies the TCG's).

  ```json
  {
    "Sid": "CityCertificateDelete",
    "Effect": "Allow",
    "Action": "acm:DeleteCertificate",
    "Resource": "arn:aws:acm:us-east-1:<account-id>:certificate/*",
    "Condition": { "StringEquals": { "aws:ResourceTag/Project": "DevOps City" } }
  }
  ```
- **Route 53:** record changes for `city.nghuy.link` and its validation
  records. Already covered: the grant is the whole `nghuy.link` zone.

The city moved from `devops-city.nghuy.link` to `city.nghuy.link` on
2026-12-19, and the old name was removed rather than redirected. The domain
comes from `CITY_SITE_DOMAIN`; changing it replaces the certificate, its
validation record and the A/AAAA aliases, and updates the distribution in
place, so set the variable just before merging the change that goes with it.

The plan role already reads all of these and the whole state bucket. The OIDC
trust is unchanged, because the city deploys from this repository's `main`
through the same `production` environment.

### Retiring a site

The frontend module's `redirect_to` retires a site. It attaches a
viewer-request CloudFront Function (`<name_prefix>-redirect`) that answers
every request with a 302 to the given successor, except `/sw.js`. That path is
answered in place with a last service worker that deletes the old app's
caches, unregisters itself and reloads its windows, because a browser refuses
a worker script that redirects and an installed copy would otherwise keep its
cached pages indefinitely. Rolling back is removing the `redirect_to` line.

It needs CloudFront Function grants on the retired site's names: Create,
Describe, Get, Update, Publish and Delete on `function/<name_prefix>-*` for
the deploy role, and `DescribeFunction` on the same names for the plan role.
The TCG's are the `TcgRedirectFunction` and `TcgRedirectFunctionRead`
statements.

The TCG was retired this way on 2026-12-17 and restored on 2026-12-19 by
removing the line, so `tcg.nghuy.link` serves the deck again and
`redirect_to` is unused. `deploy.yml` fails if `/` ever answers with a
redirect.

## Safe Teardown

> [!CAUTION]
> S3 buckets are versioned and intentionally do not use `force_destroy`.
> Resolve and confirm each exact bucket name before deleting objects or
> versions.

1. Empty every current object and every version from the production site
   bucket.
2. Run `terraform -chdir=infra/envs/prod destroy` with the same production
   variables used for apply.
3. Confirm no Terraform state still uses the backend.
4. Empty every object version from the state bucket (after the city root is
   destroyed too; see below).
5. Run `terraform -chdir=infra/bootstrap destroy` with the original bootstrap
   variables.

Production destroy removes the `tcg.nghuy.link` A/AAAA and ACM validation
records, the certificate, CloudFront distribution, and site bucket. It never
destroys the parent `nghuy.link` hosted zone.

DevOps City tears down on its own, without touching the TCG: empty every
object and version from the city site bucket, then run
`terraform -chdir=infra/envs/city-prod destroy` with the city's variables. It
removes the `city.nghuy.link` records, certificate, distribution and
bucket. Destroy both production roots before the bootstrap, which holds both
state keys.
