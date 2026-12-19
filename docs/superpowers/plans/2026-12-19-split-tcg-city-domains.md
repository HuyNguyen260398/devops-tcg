# Split TCG and City Domains: Implementation Plan

**Spec:** `docs/superpowers/specs/2026-12-19-split-tcg-city-domains-design.md`

## Global Constraints

- **Two PRs, each one commit per task.**
  - PR 1 restores the TCG.
  - PR 2 moves the city.
  - Huy merges each PR. Merging deploys.
- **No app behaviour changes.** Both apps' unit and e2e suites pass with only
  their origin constants edited.
- **The TCG's resources do not move in PR 2.**
  - `terraform -chdir=infra/envs/prod plan` must show no change from the
    shared-module edits.
  - Its module tests stay green unedited, apart from the example URLs.
- **The city's resources are kept, not re-created.**
  - The bucket, distribution, function name and state key stay.
  - The old A/AAAA records move by `moved` block.
  - Only the certificate is replaced.
- **No new IAM grant except one.** `acm:DeleteCertificate`, limited by the tag
  `Project = DevOps City`, applied by Huy outside the repo before PR 2 merges.
- **Offline checks after every infra task.** Run `terraform fmt -check`,
  `terraform test` for the touched roots and modules, `validate`, `tflint`,
  `checkov` and `actionlint`, as listed in `CLAUDE.md`.
- **The worker is a JS string from one file.** `retiring-worker.js` is the
  only copy of the retiring worker.

## PR 1: the TCG back at tcg.nghuy.link

1. **Remove the redirect.** Delete `redirect_to` and its comment from
   `infra/envs/prod/main.tf`.
   - Run `terraform -chdir=infra/envs/prod validate`.
   - The PR's Terraform plan job must show two changes: one distribution
     update in place (the function association removed) and one function
     destroyed.
2. **Smoke check.** In `deploy.yml`, after "Verify production HTTPS", add a
   step that requests `/` without `--location`.
   - It fails unless the status is 200 and no `Location` header is present.
   - Run `actionlint`.
3. **Docs.**
   - In `infra/README.md`, rewrite "Retiring the TCG" as "Retiring a site". It
     should cover how `redirect_to` works, the IAM grants it needs, and a
     line noting the TCG was retired 2026-12-17 and restored 2026-12-19.
   - In `CLAUDE.md` (Infrastructure), replace "The TCG is retired: …" with the
     restored state. It should name `redirect_to` as an available, unused
     module option.
   - Update `docs/architecture.md` if it mentions the retirement.

After merge: check that `deploy.yml` is green and the new smoke step passed.
Tell Huy the TCG grants are now optional to keep.

## PR 2: the city at city.nghuy.link

1. **Shared retiring worker.**
   - Move the worker's source out of `redirect.js.tftpl` into
     `infra/modules/frontend/retiring-worker.js`.
   - In the template, change the source to `var RETIRING_WORKER = ${worker};`.
   - Render it in `main.tf` with `worker = jsonencode(file(...))`.
   - Update `frontend/redirect.test.ts` to render with
     `JSON.stringify(readFileSync(...retiring-worker.js))`.
   - Gate: `frontend/redirect.test.ts` and the module tests pass, and
     `envs/prod` plans no change.
2. **Domain module SANs.**
   - Add `alternative_names` (default `[]`, each one non-empty and different
     from `domain_name`).
   - Set the certificate's `subject_alternative_names`.
   - Make the validation records use `for_each` over every name.
   - Extend `domain.tftest.hcl` with a run that has one SAN, using a mock
     that has two validation options. It asserts the SAN and two records.
   - The existing runs stay unedited.
3. **Frontend module legacy aliases.**
   - Add `legacy_aliases` (default `[]`), with a validation that it does not
     overlap `aliases`. Set the distribution's aliases to
     `concat(aliases, legacy_aliases)`.
   - Rename `directory-index.js` to `directory-index.js.tftpl` and render it
     with `canonical`, `legacy_hosts` (`jsonencode`) and `worker`.
   - The function does three things:
     - legacy host and `/sw.js`: answer 200 with the worker;
     - any other legacy request: answer 302 to the canonical host, keeping the
       path and query, with `no-store`;
     - otherwise: today's index rewrite.
   - The resource and function name stay the same.
   - Add tftest runs:
     - aliases are joined;
     - an overlap fails validation;
     - the code names the canonical and legacy hosts;
     - with no legacy aliases there is no host branch.
4. **Viewer-request unit test.** Add `city/viewer-request.test.ts`, run by the
   city's vitest.
   - It renders the template the way Terraform does and runs it in `vm`.
   - Cases:
     - canonical `/`, `/b/dns/` and `/b/dns` map to `index.html`;
     - legacy `/b/dns/?a=1&a=2` answers 302 to
       `https://city.nghuy.link/b/dns/?a=1&a=2`;
     - legacy `/sw.js` answers the worker as uncached JavaScript;
     - a request with no host header falls through to the rewrite.
   - Include the city's include pattern if vitest's config needs it.
5. **City root.**
   - Set `site_domain` to default `city.nghuy.link`, and add `legacy_domains`
     (default `["devops-city.nghuy.link"]`).
   - Pass `alternative_names = var.legacy_domains` to the domain module and
     `legacy_aliases = var.legacy_domains` to the frontend module.
   - Add `legacy_a`/`legacy_aaaa` records, with `for_each` over
     `legacy_domains`.
   - Add `moved` blocks from `site_a`/`site_aaaa` to
     `legacy_*["devops-city.nghuy.link"]`.
   - Update the header comment and `terraform.tfvars.example`.
   - Rewrite `city-prod.tftest.hcl`:
     - the mock certificate gets both validation options;
     - assert `site_a`/`site_aaaa` are for `city.nghuy.link`;
     - assert the legacy records are for `devops-city.nghuy.link`;
     - assert `site_url` is `https://city.nghuy.link`;
     - assert the SAN.
6. **App origin.**
   - Set `city/src/app/layout.tsx` `metadataBase` to `https://city.nghuy.link`.
   - Update `layout.test.tsx` and `scripts/sw-template.test.ts`.
   - Gate: city format, lint, typecheck, test, build, and e2e.
7. **Deploy smoke check.** In `deploy-city.yml`, after "Verify DevOps City
   over HTTPS", add a legacy step for `https://devops-city.nghuy.link`.
   - `/b/dns/?x=1` must answer 302 with
     `Location: https://city.nghuy.link/b/dns/?x=1`.
   - `/sw.js` must answer 200 with `content-type: application/javascript`.
   - Read the legacy host from `terraform output`. Add a `legacy_urls` output
     so the workflow names no domain itself.
   - Run `actionlint`.
8. **Docs.** Replace `devops-city.nghuy.link` with `city.nghuy.link` where it
   is the site's address, and describe the legacy alias:
   - `README.md`;
   - `infra/README.md` (variables, the IAM section with the new
     `CityCertificateDelete` statement, and the teardown);
   - `docs/architecture.md`;
   - `CLAUDE.md` (intro, DevOps City, Infrastructure);
   - the redirect example in `modules/frontend/variables.tf`.

   Leave dated history alone, such as older specs and plans.

### Before Huy merges PR 2

1. **IAM grant.** Huy applies `CityCertificateDelete` to the deploy role's
   inline policy `devops-tcg-deploy`, via Remote Control on the Mac.
   - It allows `acm:DeleteCertificate` on
     `arn:aws:acm:us-east-1:<account>:certificate/*`, with the condition
     `aws:ResourceTag/Project = DevOps City`.
   - Save the old policy first, as `/tmp/city-iam/deploy.old.json`.
2. **Free name.** Confirm the `nghuy.link` zone has no `city` record.
3. **Variable.** Set `CITY_SITE_DOMAIN` to `city.nghuy.link`, then re-run
   the PR's "Terraform plan" job. The city plan should show:
   - the certificate replaced, and two validation records (one unchanged, one
     new);
   - the distribution updated in place (aliases and certificate);
   - the function updated in place;
   - two records moved and two created.

   It should show nothing destroyed except the old certificate.

### After merge

Check that `deploy-city.yml` is green, including the legacy smoke step. Then
update project memory: the city is at `city.nghuy.link`, the old name is a
legacy alias, and the TCG teardown is cancelled.
