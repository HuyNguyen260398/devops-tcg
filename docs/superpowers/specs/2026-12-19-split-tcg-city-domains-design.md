# Two sites, two domains: the TCG back at tcg.nghuy.link, the city at city.nghuy.link

Date: 2026-12-19. Status: approved by Huy (2026-12-19).

Requests from Huy:

- "keep the old tcg site with the old domain (tcg.nghuy.link)"
- "rename the devops city site with new domain: city.nghuy.link"
- "please remove devops-city.nghuy.link, we will use city.nghuy.link for the new site"

## Intent

The TCG deck and DevOps City should be two separate sites, each on its own
domain:

- the deck at `tcg.nghuy.link`, as it was before 2026-12-17;
- the city at the shorter `city.nghuy.link`.

The old city name goes away entirely.

## Where things stand

- **The TCG redirect.** `infra/envs/prod` sets the frontend module's
  `redirect_to` (PR #14, 2026-12-17).
  - Every request to `tcg.nghuy.link` gets a 302 to
    `https://devops-city.nghuy.link/`.
  - `/sw.js` gets a worker that unregisters an installed TCG.
- **The TCG is still published.** `deploy.yml` never stopped publishing the
  TCG, so the bucket behind the redirect holds the current export.
- **The city's domain.** `infra/envs/city-prod` serves the city at
  `devops-city.nghuy.link`.
  - The domain comes from the `CITY_SITE_DOMAIN` repository variable.
  - The `site_domain` default only backs it up.
- **The planned teardown.** The TCG teardown pencilled in for about
  2027-01-16 is cancelled.

## Goals

1. `tcg.nghuy.link` serves the TCG deck again.
2. `city.nghuy.link` is the city's only address.
   - Its metadata, smoke checks, docs and tests all name it.
   - `devops-city.nghuy.link` has no DNS records and is not on the
     certificate.
3. Neither change touches the other site's resources.

## Non-goals

- A redirect or a forwarding address from `devops-city.nghuy.link`. Huy chose
  to remove it.
- Renaming the city's internal names: the bucket, `name_prefix`
  (`devops-city-prod`), the state key, the Project tag and the workflow.
- Cross-links between the sites, or any change to either app's content or UI.

## Anti-goals

- **No replaced city storage.** A city deploy that replaces the bucket or the
  distribution would mean downtime and orphaned objects.
- **No change to the TCG's resources from PR 2.** In particular, the TCG's
  certificate must not become deletable.

## Approaches

1. **Change the domain in place on the city's existing stack.** Chosen.
   - Only the certificate and the two alias records are replaced.
   - The bucket, distribution, functions and state stay.
2. **A new stack for `city.nghuy.link`, then tear down the old one.** This
   means a second bucket and distribution, a migration and a manual teardown,
   all for an address change.
3. **Approach 1 plus renaming the internal names.** Renaming replaces the
   bucket, the functions and the IAM scopes for names nobody sees.

## Design

### PR 1: restore the TCG

- **Remove the redirect.**
  - Delete the `redirect_to` line and its comment from
    `infra/envs/prod/main.tf`.
  - Terraform drops the function association from the distribution, then
    deletes `devops-tcg-prod-redirect`.
  - The deploy role's `TcgRedirectFunction` grant already allows the delete.
- **Keep the module option.** `redirect_to` stays in `modules/frontend`,
  tested and unused, as the documented way to retire a site.
- **Returning visitors.**
  - The redirect was a 302 with `no-store`, so no browser kept it.
  - An installed TCG has already unregistered itself.
  - The production page registers the real worker again on the next visit.
- **Smoke check.**
  - `deploy.yml`'s "Verify production HTTPS" uses `--location`, so it would
    pass even if the redirect came back.
  - Add a step that requests `/` without following redirects. It fails unless
    the status is 200 and there is no `Location` header.
- **Docs.**
  - In `infra/README.md`, rewrite "Retiring the TCG" as "Retiring a site". It
    covers how the option works, the grants it needs, and when the TCG was
    retired and restored.
  - Update the "TCG is retired" paragraph in `CLAUDE.md`, and
    `docs/architecture.md` if it mentions the retirement.
- **IAM afterwards (optional, Huy).** The `TcgRedirectFunction` and
  `TcgRedirectFunctionRead` statements then guard nothing. Huy can drop them
  or keep them for a future retirement.

### PR 2: move the city to city.nghuy.link

- **Default domain.** `infra/envs/city-prod/variables.tf` defaults
  `site_domain` to `city.nghuy.link`.
  - Update the header comment in `main.tf` and `terraform.tfvars.example`.
- **The certificate is replaced.**
  - Changing `domain_name` replaces the certificate.
  - `create_before_destroy` issues and validates the new one, the
    distribution switches to it, and the old one is deleted last.
- **The validation record.**
  - Its `for_each` key is the domain name, so the old record is destroyed and
    a new one is created.
  - These are distinct names, so they cannot collide.
- **Alias records.** Changing the name replaces `site_a` and `site_aaaa`, from
  `devops-city.nghuy.link` to `city.nghuy.link`. There is a short gap only on
  the old name, which is going away.
- **The distribution changes in place.** Its aliases and certificate change.
  The bucket and the `directory_index` function are untouched.
- **City app.**
  - `city/src/app/layout.tsx` sets `metadataBase` to `https://city.nghuy.link`.
  - `layout.test.tsx` and `scripts/sw-template.test.ts` use the new origin.
- **Workflows.** `deploy-city.yml` and `quality.yml` already take the domain
  from `CITY_SITE_DOMAIN`, so they need no code change. The smoke check
  follows `site_url`.
- **Docs.** Replace the city's address in the current docs:
  - `README.md`;
  - `infra/README.md` (variables, setup commands, IAM, teardown);
  - `docs/architecture.md`;
  - `CLAUDE.md`;
  - the module tests' and `frontend/redirect.test.ts`'s example URLs;
  - the `redirect_to` validation message.

  Dated specs and plans stay as written.
- **Installed apps.** A city app installed from the old address stops
  updating. Huy accepted this by choosing to remove the name.

### Outside the repo (Huy, before merging PR 2)

1. **IAM: allow deleting the old certificate.**
   - Neither role can delete a certificate today, so the apply would fail
     after the new certificate is in place.
   - Add a deploy-role statement, `CityCertificateDelete`, to the inline
     policy `devops-tcg-deploy`. It allows `acm:DeleteCertificate` on
     `arn:aws:acm:us-east-1:<account>:certificate/*`.
   - Add the condition `aws:ResourceTag/Project = "DevOps City"`, so the TCG's
     certificate stays undeletable.
   - Save the old policy first. The plan role needs nothing new.
2. **Free name.** Confirm the `nghuy.link` zone has no `city` record.
3. **Variable.** Set `CITY_SITE_DOMAIN` to `city.nghuy.link` right before
   merging, then re-run the PR's Terraform plan.
   - Any city deploy from `main` in between would otherwise apply the new name
     early.
   - The code change is only cosmetic, so that would be harmless, but the plan
     should be reviewed against the real value.

## Rollout

| Step | Effect | Undo |
| --- | --- | --- |
| PR 1 merge | `deploy.yml` applies `envs/prod`. The redirect goes and the TCG serves. | Re-add `redirect_to` |
| IAM and variable | Huy, by Remote Control on the Mac | Restore the saved policy and the old value |
| PR 2 merge | `deploy-city.yml` adds the new certificate and records, then removes the old ones | Revert PR 2 and the variable. The certificate is replaced again, under the same grant. |

## Contracts

- `envs/prod`'s plan shows only the distribution updated in place and the
  redirect function destroyed.
- `city-prod.tftest.hcl` asserts:
  - `site_a`/`site_aaaa` are for `city.nghuy.link`;
  - `site_url` is `https://city.nghuy.link`;
  - the certificate is for `city.nghuy.link`.
- City plan with the new variable:
  - the certificate is replaced;
  - one validation record is replaced;
  - two alias records are replaced;
  - the distribution is updated in place;
  - nothing else changes.
- Every app unit and e2e suite passes with only the origin constants edited.

## Left to the builder

- The wording of the docs.
- The exact `curl` for the no-redirect check.
- Whether `frontend/redirect.test.ts` keeps a city URL as its example target.
