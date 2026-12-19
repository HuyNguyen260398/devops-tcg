# Two sites, two domains: the TCG back at tcg.nghuy.link, the city at city.nghuy.link

Date: 2026-12-19. Huy's request: "I want to keep the old tcg site with the old
domain (tcg.nghuy.link)" and "rename the devops city site with new domain:
city.nghuy.link".

## Where things stand

- `infra/envs/prod` sets the frontend module's `redirect_to` (PR #14,
  2026-12-17). Every request to `tcg.nghuy.link` gets a 302 to
  `https://devops-city.nghuy.link/`, and `/sw.js` gets a worker that
  unregisters an installed TCG.
- `deploy.yml` never stopped publishing the TCG. The bucket behind the
  redirect holds the current export, so the TCG only has to stop being
  redirected.
- The city is served at `devops-city.nghuy.link` by `infra/envs/city-prod`.
  The domain comes from the `CITY_SITE_DOMAIN` repository variable. The
  `site_domain` default in `variables.tf` only backs it up.
- The TCG teardown pencilled in for about 2027-01-16 no longer happens.

## Goals

1. `tcg.nghuy.link` serves the TCG deck again, as it did before 2026-12-17.
2. `city.nghuy.link` is the city's canonical address. Its metadata, smoke
   checks, docs and tests all name it.
3. Nothing already pointing at `devops-city.nghuy.link` breaks. A bookmark, a
   shared `/b/dns/` link or an installed city app still lands on the same
   page at the new address.
4. Each site keeps its own state, bucket, distribution and deploy workflow.
   Neither change touches the other site's resources.

## Not in scope

- Renaming the city's bucket, `name_prefix` (`devops-city-prod`), state key,
  Project tag or workflow. They are internal names. Renaming them would
  replace resources and IAM grants for no visible gain.
- Cross-links between the two sites.
- Any change to either app's content or UI.

## Design

### Part 1: restore the TCG (PR 1)

- **Remove the redirect.** Delete the `redirect_to` line, and the comment
  above it, from `infra/envs/prod/main.tf`. Terraform removes the
  distribution's function association and then deletes
  `devops-tcg-prod-redirect`. The deploy role's `TcgRedirectFunction` grant
  already allows that delete.
- **Keep the module feature.** `redirect_to` stays in `modules/frontend`,
  tested but unused. It is the proven way to retire a site, and Part 2 reuses
  its retiring worker.
- **Returning visitors.**
  - The redirect was a 302 with `no-store`, so no browser kept it.
  - A TCG app installed before the redirect has already unregistered itself.
  - On the next visit the page registers the real worker again. That is the
    ordinary production path in `layout.tsx`, so no extra code is needed.
- **Smoke check.** `deploy.yml`'s "Verify production HTTPS" uses
  `--location`, so it would still pass while the redirect is live. Add a check
  that `/` answers 200 with no `Location` header. A regression back to the
  redirect then fails the deploy.
- **Docs.**
  - In `infra/README.md`, rewrite "Retiring the TCG" as a short history. It
    should say the redirect was removed on 2026-12-19 and how to retire a site
    again.
  - Update the "TCG is retired" paragraph in `CLAUDE.md`.
  - Update `docs/architecture.md` where it says so.
- **IAM follow-up, optional.** Once PR 1 has deployed, the `TcgRedirectFunction`
  and `TcgRedirectFunctionRead` statements guard nothing. Huy can drop them, or
  keep them for a future retirement. Either way it is outside the repo.

### Part 2: move the city to city.nghuy.link (PR 2)

#### One distribution, two names

The city's existing distribution serves both hostnames.

- `city.nghuy.link` is the canonical name and serves the export.
- `devops-city.nghuy.link` becomes a **legacy alias**. Every request to it
  gets a redirect to the same path and query on `city.nghuy.link`.

This needs no second bucket, distribution or state root. The old name costs
only a SAN on the certificate and two alias records, so it can stay
indefinitely.

Alternatives considered:

- **Drop the old name outright.** This is simpler, but it breaks every link
  and installed app from the last three days. That includes anyone who
  followed the TCG's redirect.
- **A separate redirect-only stack for the old name.** It would reuse
  `redirect_to`, but that sends every path to the root. It also adds a bucket,
  a distribution and a state key just to answer redirects.

#### Domain module: alternative names

- `modules/domain` gains `alternative_names` (a list of strings, default `[]`).
  It is passed to the certificate as `subject_alternative_names`.
- The validation records use `for_each` over
  `toset(concat([var.domain_name], var.alternative_names))`.
- The TCG passes nothing, so its certificate and its one validation record
  plan as no change.

#### Frontend module: legacy aliases

- `modules/frontend` gains `legacy_aliases` (a list of hostnames, default `[]`).
  - The distribution's aliases become `concat(var.aliases, var.legacy_aliases)`.
  - The canonical host is `var.aliases[0]`.
  - A validation rejects any name that appears in both lists.
- The viewer-request function that already serves the city's folder URLs
  (`directory-index.js`, resource `directory_index`, name
  `devops-city-prod-directory-index`) becomes a template,
  `directory-index.js.tftpl`. It renders from `canonical` and `legacy_hosts`.
  - If the request's `host` header is a legacy host and the URI is `/sw.js`,
    it answers 200 with the retiring worker. That worker clears the caches,
    unregisters, and reloads its windows, which then follow the redirect. A
    browser refuses a redirected worker script, so without this an installed
    city app on the old origin would keep its cached city for ever.
  - If the host is any other legacy host, it answers 302 with
    `Location: https://<canonical><uri><query>` and `cache-control: no-store`.
    Repeated query values are rebuilt in order.
  - Otherwise it rewrites folder URLs to `index.html` exactly as today.
  - With `legacy_hosts` empty it behaves byte-for-byte like today's function.
- The function keeps its resource address and name, so it updates in place.
  The existing `CityDirectoryIndexFunction` grant (Update and Publish on
  `function/devops-city-prod-*`) already covers it.
- **302, not 301.** This matches the TCG's redirect, so the move can still be
  rolled back. Switching to 301 later is a one-word change once the new name
  has settled.
- **Shared retiring worker.**
  - The worker's source moves out of `redirect.js.tftpl` into
    `modules/frontend/retiring-worker.js`, a plain script.
  - Both templates take it as `${worker}`, rendered with
    `jsonencode(file(...))`, so it lands as one JS string literal.
  - The tests render it the same way (`JSON.stringify`).

#### City root

- `infra/envs/city-prod/variables.tf`:
  - `site_domain` defaults to `city.nghuy.link`.
  - A new `legacy_domains` variable defaults to `["devops-city.nghuy.link"]`.
  - Both are passed to the modules (`alternative_names`, `legacy_aliases`).
- The records:
  - The current `site_a` and `site_aaaa` records are moved with `moved` blocks
    to `legacy_a["devops-city.nghuy.link"]` and
    `legacy_aaaa["devops-city.nghuy.link"]`, which use `for_each` over
    `legacy_domains`. The old records are kept, not deleted and re-created.
  - New `site_a` and `site_aaaa` records are created for `city.nghuy.link`.
  - Without the move, Terraform could try to create the legacy records before
    deleting the old ones, and Route 53 refuses a record that already exists.
- **The certificate.**
  - Changing `domain_name` replaces it. `create_before_destroy` makes the new
    one (with `city.nghuy.link` and the SAN `devops-city.nghuy.link`) and
    validates it.
  - The distribution then switches to it, and only then is the old one
    deleted.
  - The SAN's validation record keeps its `for_each` key. ACM issues the same
    CNAME for the same name in the same account, so that record should plan as
    no change.
- `site_url` stays `https://${var.site_domain}`.

#### Apps, tests and workflows

- City app:
  - `city/src/app/layout.tsx` sets `metadataBase` to `https://city.nghuy.link`.
  - `layout.test.tsx` and `scripts/sw-template.test.ts` use the new origin.
- `deploy-city.yml`: the smoke check also asserts the legacy redirect.
  - `https://devops-city.nghuy.link/b/dns/?x=1` must answer 302 with
    `Location: https://city.nghuy.link/b/dns/?x=1`.
  - The old host's `/sw.js` must answer 200 with JavaScript.
- `quality.yml` needs no change. It already plans with `CITY_SITE_DOMAIN`.
- Docs:
  - `README.md` and `infra/README.md`: the variable value, the setup commands
    and the teardown text.
  - `docs/architecture.md`.
  - `CLAUDE.md`, both mentions.
  - `frontend/redirect.test.ts` and the module tests' example URLs.

#### Outside the repo (Huy, before merging PR 2)

1. **IAM: allow deleting the city's old certificate.**
   - Neither role can delete a certificate today, and without that the apply
     fails after the new certificate is in place.
   - Add a deploy-role statement, `CityCertificateDelete`, that allows
     `acm:DeleteCertificate` on `arn:aws:acm:us-east-1:<account>:certificate/*`.
   - Add the condition `aws:ResourceTag/Project = "DevOps City"`, so the TCG's
     certificate stays undeletable.
   - The plan role needs nothing new.
2. **Check `city.nghuy.link` is free.** Make sure the `nghuy.link` zone has no
   record for it.
3. **Variable.** Set the repository variable `CITY_SITE_DOMAIN` to
   `city.nghuy.link`.
   - Do this right before merging, then re-run the PR's Terraform plan to
     review the real change.
   - Any city deploy from `main` in between would apply the new name with the
     old code, which has no legacy alias.

## Rollout

| Step | What happens | Reversible by |
| --- | --- | --- |
| PR 1 merge | `deploy.yml` applies `envs/prod`. The redirect function goes and the TCG serves again. | Re-adding the `redirect_to` line |
| IAM + variable | Huy, via Remote Control on the Mac as before | Restoring the saved policy copy and the old variable |
| PR 2 merge | `deploy-city.yml` makes the new certificate, adds the alias and records, updates the function and deletes the old certificate | Reverting PR 2 and setting the variable back. This replaces the certificate again, and the grant covers it. |

The two PRs are independent. PR 1 can merge first, since it needs no outside
step.

## Contracts

- `modules/domain` test:
  - With `alternative_names`, the certificate lists them and there is one
    validation record per name.
  - Without them, the TCG's plan is unchanged.
- `modules/frontend` tests:
  - `legacy_aliases` joins the aliases.
  - Overlapping lists fail validation.
  - The function renders the canonical host and every legacy host.
  - Without legacy aliases, the rendered code equals today's
    `directory-index.js`.
- `envs/city-prod` test:
  - `city.nghuy.link` records and `site_url`.
  - Legacy records for `devops-city.nghuy.link`.
  - The certificate's SAN.
- A unit test runs the rendered viewer-request function in `vm`, as
  `frontend/redirect.test.ts` does. It lives in `city/viewer-request.test.ts`
  and checks:
  - the legacy-host 302 keeps the path and query;
  - the legacy `/sw.js` answers with the worker;
  - canonical-host folder URLs still map to `index.html`.
- `frontend/redirect.test.ts` keeps passing with the worker read from the
  shared file.
- Every existing app unit and e2e suite passes unmodified apart from the
  origin constants.
