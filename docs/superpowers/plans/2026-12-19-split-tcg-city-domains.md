# Split TCG and City Domains: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve the TCG deck at `tcg.nghuy.link` again, and move DevOps City
from `devops-city.nghuy.link` to `city.nghuy.link`. The old city name is
removed outright.

**Architecture:**

- **PR 1** deletes the `redirect_to` line in `infra/envs/prod` and adds a
  deploy smoke step that fails on any redirect.
- **PR 2** changes `infra/envs/city-prod`'s domain in place. The ACM
  certificate and the A/AAAA records are replaced. The bucket, the
  distribution and the functions stay.
- The city app's own origin constants change with it.

**Tech Stack:** Terraform 1.15.5 (native `.tftest.hcl` with mock providers),
GitHub Actions, Next.js 14 static export, vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-19-split-tcg-city-domains-design.md`

## Global Constraints

- **Two PRs from branch `claude/project-thread-pfojmy`.**
  - PR 1 is Tasks 1–2. PR 2 is Tasks 3–5.
  - Reset the branch from `origin/main` after PR 1 merges.
  - Huy merges each PR. Merging deploys.
- **One commit per task, made when the task is done.**
  - Every task ends with a commit step that adds only that task's files and
    pushes the branch.
  - A task is not done until its checks pass and that commit is pushed.
  - Never fold two tasks into one commit, and never start the next task with
    uncommitted changes.
  - Messages are conventional (`fix:`, `ci:`, `docs:`) and end with the
    session's `Co-Authored-By` trailer.
- **New domain.** `city.nghuy.link`. Old domain: `devops-city.nghuy.link`.
  There is no redirect, alias or SAN for the old name.
- **Unchanged names.**
  - `name_prefix` stays `devops-city-prod`.
  - The bucket variable, the state key `city-prod/terraform.tfstate`, the
    Project tag `DevOps City` and the workflow files keep their names.
- **No TCG change from PR 2.** `infra/envs/prod` and both shared modules are
  untouched in PR 2, apart from example URLs in module tests and messages.
- **No new dependencies.** Neither app gains any. No AWS keys, OIDC only.
- **Dated history stays.** Do not edit older specs and plans under
  `docs/superpowers/`.
- **Offline checks.** After an infra or workflow task, run every check that
  applies:

  ```bash
  terraform fmt -check -recursive infra
  terraform -chdir=infra/envs/city-prod init -backend=false && terraform -chdir=infra/envs/city-prod test
  terraform -chdir=infra/envs/prod init -backend=false && terraform -chdir=infra/envs/prod validate
  terraform -chdir=infra/modules/frontend test
  tflint --chdir=infra --recursive
  actionlint .github/workflows/*.yml
  ```

## Review Focus

1. **The TCG smoke check must actually catch a redirect.** A step that
   follows redirects passes while the redirect is live.
   - Task 2 Step 2 proves the step fails against a local 302 and passes
     against a plain 200.
2. **The city plan must not replace the bucket or the distribution.**
   - Task 3's tftest asserts that the bucket name and `name_prefix` are
     unchanged.
   - The PR's Terraform plan job, run with `CITY_SITE_DOMAIN=city.nghuy.link`,
     must list only these changes:
     - the certificate, replaced;
     - one validation record, replaced;
     - `site_a` and `site_aaaa`, replaced;
     - the distribution, updated in place.
3. **A stale `devops-city` string left in a live file.**
   - Task 5 ends with a grep that must print only dated history.
4. **The certificate deletion fails at apply time.** No offline check can
   catch this, so the PR body must list the IAM grant as a merge blocker
   (Task 5).
5. **The service-worker origin test.** `city/scripts/sw-template.test.ts`
   builds URLs from `ORIGIN`. A half-edited constant passes a test that
   happens not to compare hosts.
   - Task 4 runs the whole city unit suite, not just the edited files.

---

## PR 1: the TCG back at tcg.nghuy.link

### Task 1: Remove the TCG redirect

**Files:**
- Modify: `infra/envs/prod/main.tf` (delete the `redirect_to` line and the
  three comment lines above it)
- Modify: `infra/README.md` (rewrite "### Retiring the TCG" as
  "### Retiring a site")
- Modify: `CLAUDE.md` (the Infrastructure paragraph from "The TCG is
  retired:" to "runs that function's code.")
- Modify: `docs/architecture.md` (only if it describes the redirect as live)

**Interfaces:**
- Consumes: the `modules/frontend` `redirect_to` option, which keeps its
  default `""`.
- Produces: nothing for later tasks.

- [ ] **Step 1: Delete the line.** In `module "frontend"` in
  `infra/envs/prod/main.tf`, delete `redirect_to = "https://devops-city.nghuy.link/"`
  and the comment block above it.
- [ ] **Step 2: Validate.** Run the `envs/prod` init and validate, then
  `terraform -chdir=infra/modules/frontend test`.
  Expected: `Success! The configuration is valid.` and all frontend runs
  pass. The module tests still cover `redirect_to`.
- [ ] **Step 3: Docs.**
  - `infra/README.md` "Retiring a site" covers:
    - what `redirect_to` does: a 302 to the successor, and `/sw.js` answered
      with the retiring worker;
    - the grants it needs: Create, Describe, Get, Update, Publish and Delete
      on `function/<name_prefix>-*`, plus `DescribeFunction` for the plan
      role;
    - the history: the TCG was retired 2026-12-17 and restored 2026-12-19, by
      removing the line.
  - In `CLAUDE.md`, the TCG paragraph says `tcg.nghuy.link` serves the deck,
    and that `redirect_to` is an available, unused module option tested by
    `frontend/redirect.test.ts`.
- [ ] **Step 4: Format check.** Run `terraform fmt -check -recursive infra`.
  Expected: exit 0.
- [ ] **Step 5: Commit the task and push.** Commit only this task's files,
  then push so the PR shows the task done:

  ```bash
  git add -- infra/envs/prod/main.tf infra/README.md CLAUDE.md docs/architecture.md
  git commit -m "fix(infra): serve the TCG at tcg.nghuy.link again" -- infra/envs/prod/main.tf infra/README.md CLAUDE.md docs/architecture.md
  git push -u origin claude/project-thread-pfojmy
  ```

  Expected: `git status --short` prints nothing, and `git log -1 --stat`
  lists only the files above.

### Task 2: Fail the TCG deploy on a redirect

**Files:**
- Modify: `.github/workflows/deploy.yml`, adding a new step after
  "Verify production HTTPS".

**Interfaces:**
- Consumes: `steps.tf.outputs.site_url`.
- Produces: nothing.

- [ ] **Step 1: Add the step "Verify the deck is served, not redirected".**

  ```bash
  read -r code location < <(curl --silent --show-error --output /dev/null \
    --retry 12 --retry-all-errors --retry-delay 10 \
    --write-out '%{http_code} %{redirect_url}' "$SITE_URL/")
  if [ "$code" != "200" ] || [ -n "$location" ]; then
    echo "Expected 200 with no redirect from $SITE_URL/, got $code ${location:-}" >&2
    exit 1
  fi
  echo "OK $SITE_URL/ serves the deck"
  ```

  Pass `SITE_URL` through `env:`, not inline `${{ }}`, as
  `deploy-city.yml` does.
- [ ] **Step 2: Check both outcomes locally.**
  - Run the script body with `SITE_URL` pointed at a local static server
    (`python3 -m http.server` in `frontend/out`). Expect `OK`.
  - Run it against a one-line local server that answers every request with
    `302` and a `Location` header. Expect exit 1.
- [ ] **Step 3: Lint.** Run `actionlint .github/workflows/deploy.yml`.
  Expected: no output.
- [ ] **Step 4: Commit the task and push.** Commit only this task's files,
  then push so the PR shows the task done:

  ```bash
  git add -- .github/workflows/deploy.yml
  git commit -m "ci: fail the TCG deploy if / redirects" -- .github/workflows/deploy.yml
  git push -u origin claude/project-thread-pfojmy
  ```

  Expected: `git status --short` prints nothing, and `git log -1 --stat`
  lists only the files above.
### After Task 2: open PR 1

- [ ] **Open PR 1.**
  - Confirm the PR's Terraform plan job lists only two changes:
    - `module.frontend.aws_cloudfront_distribution.site`, updated in place;
    - `module.frontend.aws_cloudfront_function.redirect[0]`, destroyed.
  - Hand it to Huy to merge. After the merge, check that `deploy.yml` is
    green, including the new step.

---

## PR 2: the city at city.nghuy.link

### Task 3: Move city-prod to city.nghuy.link

**Files:**
- Modify: `infra/envs/city-prod/variables.tf` (`site_domain` default
  `"city.nghuy.link"`)
- Modify: `infra/envs/city-prod/main.tf` (header comment names
  `city.nghuy.link`)
- Modify: `infra/envs/city-prod/terraform.tfvars.example`
  (`site_domain = "city.nghuy.link"`)
- Test: `infra/envs/city-prod/tests/city-prod.tftest.hcl`

**Interfaces:**
- Consumes: the `modules/domain` and `modules/frontend` modules, unchanged.
- Produces: `output.site_url == "https://city.nghuy.link"`, which
  `deploy-city.yml` checks against `CITY_SITE_DOMAIN`.

- [ ] **Step 1: Update the test first.**
  - In the mock certificate, set `domain_name = "city.nghuy.link"` and
    `resource_record_name = "_test.city.nghuy.link."`.
  - Rename the run to `city_on_city_nghuy_link` and assert:

    ```hcl
    assert {
      condition     = aws_route53_record.site_a.name == "city.nghuy.link" && aws_route53_record.site_aaaa.name == "city.nghuy.link"
      error_message = "The A and AAAA aliases must be for city.nghuy.link."
    }
    assert {
      condition     = output.site_url == "https://city.nghuy.link"
      error_message = "site_url must be the city's HTTPS address."
    }
    assert {
      condition     = var.site_domain == "city.nghuy.link"
      error_message = "The default domain, and so the certificate, must be city.nghuy.link."
    }
    ```

    The existing `name_prefix == "devops-city-prod"` assertion stays.
  - `modules/domain` exposes no domain output, and none is added for a test.
    The certificate's domain is its `domain_name` input, which is
    `var.site_domain`.
- [ ] **Step 2: Run the test and see it fail.** Run
  `terraform -chdir=infra/envs/city-prod test`.
  Expected: FAIL on the `city.nghuy.link` assertions.
- [ ] **Step 3: Change the defaults.** Edit `variables.tf`, `main.tf` and the
  tfvars example as listed under Files.
- [ ] **Step 4: Run the test and see it pass.** Run the same command.
  Expected: `Success! 1 passed, 0 failed.` Then run the rest of the offline
  checks from Global Constraints.
- [ ] **Step 5: Commit the task and push.** Commit only this task's files,
  then push so the PR shows the task done:

  ```bash
  git add -- infra/envs/city-prod
  git commit -m "fix(city): move DevOps City to city.nghuy.link" -- infra/envs/city-prod
  git push -u origin claude/project-thread-pfojmy
  ```

  Expected: `git status --short` prints nothing, and `git log -1 --stat`
  lists only the files above.

### Task 4: City app origin

**Files:**
- Modify: `city/src/app/layout.tsx:8` (`new URL("https://city.nghuy.link")`)
- Test: `city/src/app/layout.test.tsx:8` (expect `"https://city.nghuy.link/"`)
- Test: `city/scripts/sw-template.test.ts:8`
  (`const ORIGIN = "https://city.nghuy.link";`)

**Interfaces:**
- Consumes: nothing.
- Produces: nothing.

- [ ] **Step 1: Write the failing test.** Edit `layout.test.tsx` to expect
  `https://city.nghuy.link/`.
- [ ] **Step 2: Run it and see it fail.** Run
  `pnpm --dir city exec vitest run src/app/layout.test.tsx`.
  Expected: FAIL on the `metadataBase` href.
- [ ] **Step 3: Change the origin.** Edit `layout.tsx` and set `ORIGIN` in
  `sw-template.test.ts`.
- [ ] **Step 4: Run the city gate.**

  ```bash
  pnpm --dir city format:check && pnpm --dir city lint && pnpm --dir city typecheck && pnpm --dir city test && pnpm --dir city build && pnpm --dir city test:e2e
  ```

  Expected: everything passes. `perf.spec.ts` is noisy in the container; on
  a miss, re-run only that spec.
- [ ] **Step 5: Commit the task and push.** Commit only this task's files,
  then push so the PR shows the task done:

  ```bash
  git add -- city/src/app/layout.tsx city/src/app/layout.test.tsx city/scripts/sw-template.test.ts
  git commit -m "fix(city): use city.nghuy.link as the app's origin" -- city/src/app/layout.tsx city/src/app/layout.test.tsx city/scripts/sw-template.test.ts
  git push -u origin claude/project-thread-pfojmy
  ```

  Expected: `git status --short` prints nothing, and `git log -1 --stat`
  lists only the files above.

### Task 5: Docs, example URLs and the PR

**Files:**
- Modify: `README.md`, `infra/README.md`, `docs/architecture.md`,
  `CLAUDE.md`. Replace the city's address with `city.nghuy.link` wherever it
  is the live address.
  - In `infra/README.md`, the city variable becomes
    `CITY_SITE_DOMAIN: city.nghuy.link`, and the setup `-var` changes too.
  - The IAM section gains the `CityCertificateDelete` statement.
  - The teardown text changes.
- Modify: `infra/modules/frontend/variables.tf:65` (the example in the
  `redirect_to` error message)
- Modify: `infra/modules/frontend/tests/frontend.tftest.hcl` (example
  aliases and URLs at lines 45, 67, 91, 100, 116 and 136)
- Modify: `frontend/redirect.test.ts:9` (`TARGET = "https://city.nghuy.link/"`)

**Interfaces:**
- Consumes: nothing.
- Produces: nothing.

- [ ] **Step 1: Change the example values.** Replace them in the module test,
  the error message and `frontend/redirect.test.ts`. In the tftest, keep the
  assertion strings consistent with the inputs, such as the
  `var TARGET = \"https://city.nghuy.link/\";` check.
- [ ] **Step 2: Run the affected suites.** Run
  `terraform -chdir=infra/modules/frontend test` and
  `pnpm --dir frontend exec vitest run redirect.test.ts`.
  Expected: everything passes.
- [ ] **Step 3: Update the docs.**
  - The `infra/README.md` IAM section adds this statement:

    ```json
    {
      "Sid": "CityCertificateDelete",
      "Effect": "Allow",
      "Action": "acm:DeleteCertificate",
      "Resource": "arn:aws:acm:us-east-1:<account-id>:certificate/*",
      "Condition": { "StringEquals": { "aws:ResourceTag/Project": "DevOps City" } }
    }
    ```

  - Add a note that it lets a city domain change replace the city's
    certificate, and that the TCG's stays undeletable.
- [ ] **Step 4: Check for leftover old names.** Run
  `git grep -n "devops-city\.nghuy\.link" -- . ':!docs/superpowers'`.
  - Expected: matches only in prose that tells the history, such as
    "moved from devops-city.nghuy.link on 2026-12-19".
  - Any other match is a missed edit.
- [ ] **Step 5: Commit the task and push.** Commit only this task's files,
  then push so the PR shows the task done:

  ```bash
  git add -- README.md infra/README.md docs/architecture.md CLAUDE.md infra/modules/frontend frontend/redirect.test.ts
  git commit -m "docs: DevOps City lives at city.nghuy.link" -- README.md infra/README.md docs/architecture.md CLAUDE.md infra/modules/frontend frontend/redirect.test.ts
  git push -u origin claude/project-thread-pfojmy
  ```

  Expected: `git status --short` prints nothing, and `git log -1 --stat`
  lists only the files above.
### After Task 5: open PR 2

- [ ] **Open PR 2.** The body lists Huy's three blockers, in order:
  1. Apply `CityCertificateDelete` to `devops-tcg-deploy`, saving the old
     policy first.
  2. Confirm the `nghuy.link` zone has no `city` record.
  3. Set `CITY_SITE_DOMAIN=city.nghuy.link`, then re-run the Terraform plan
     job.

  Check the re-run plan against Review Focus 2. After the merge, check that
  `deploy-city.yml` is green, then update project memory: the city is at
  `city.nghuy.link`, the old name is gone, and the TCG teardown is cancelled.
