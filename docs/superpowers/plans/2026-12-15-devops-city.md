# DevOps City Implementation Plan (Phases 1–3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Status (2026-12-15):** Tasks 1–13 are done. The owner approved the
> grey-box city on 2026-12-15 with no layout changes, noting that the plain
> block buildings are too basic; that is what Phase 4's district art
> replaces. Phase 3 is next.
>
> Phases 1–3 (workspace, grey-box city, go live) are planned task by task below. Phases 4–6 (district art,
> life and polish, game layer) each get their own spec and plan when they
> start. They are outlined at the end so the earlier phases leave room for them.

**Goal:** Ship a first, art-free "grey-box" DevOps City at `https://devops-city.nghuy.link`. It is an isometric map you pan and zoom, with all 49 concepts standing as clickable buildings in six districts. It runs alongside the TCG, which is left unchanged.

**Architecture:** A root pnpm workspace with three members: the existing `frontend/` (TCG), a new `city/` Next.js static export, and `packages/concepts`, which holds the concept types, the 49 cards and `filterCards`, shared as TypeScript source. The city draws an isometric SVG world. One pure projection module and one pure camera module drive a single `<g transform>`. Each building is a focusable SVG button. Clicking one opens a panel showing its `ConceptCardData`. Placement lives in a city-only `placements.ts` keyed by card id. Infrastructure is a new Terraform root, `infra/envs/city-prod`, with its own state key. It reuses `modules/domain` and `modules/frontend`, and a separate `deploy-city.yml` publishes it.

**Tech Stack:** Next.js 14.2 static export, React 18, Tailwind 3, Vitest + jsdom, Playwright (Chromium), Terraform 1.15.5 with native tests, GitHub Actions + OIDC + AWS CLI.

**Spec:** `docs/superpowers/specs/2026-12-15-devops-city-design.md`

**Decided by the owner (2026-12-15):** a new site next to the TCG, not a replacement; free-camera exploration first, with no avatar; the deploy and plan roles may be widened for the city's resources, and the owner makes that change outside the repo (Task 14).

**Still open, and assumed here until the owner says otherwise:** the six district cultures are as listed in the spec; nothing is stored in the browser except the theme; the card photos and sketches are not used in the city; work is committed to `main` locally and pushed only when the owner asks.

## Global Constraints

- **The TCG must not change in behaviour.** Every contract in `CLAUDE.md` still holds. The TCG's Vitest, coverage (85/85/80/85) and Playwright suites stay green after every task, and `tcg.nghuy.link` serves the same site.
- **Runtime dependencies.** The city ships only `next`, `react` and `react-dom`, plus the workspace's own `@devops/concepts`. There are no map, gesture, animation or 3D libraries. Dev-only tools are fine, for example `@axe-core/playwright`.
- **No third-party fetch at runtime.** Fonts and art are committed and self-hosted. The CSP is the TCG's: `default-src 'self'`, with inline style and script allowed for the Next export.
- **Original work only.** No SVG, CSS, script or traced art from designed-to-scale.vercel.app or any other site. The reference sets the style only.
- **Colour from tokens.** Every colour is a custom property in `city/src/app/globals.css`, mapped to semantic Tailwind names. No hex literals or palette classes go in components, and that includes SVG `fill`/`stroke`, which use `var(--…)`.
- **Concept content is untouched.** `ConceptCardData` and the 49 cards move to `packages/concepts` byte for byte, and the content-contract test moves with them.
- **Accessibility floor.** Every building is reachable with Tab and has an accessible name equal to its card title. A directory list reaches every building without the map. Under `prefers-reduced-motion: reduce`, camera fly-to animation does not run. Phone targets are at least 44px. There is no horizontal document overflow at 320px.
- **SVG budget.** The whole world stays at or under 8,000 SVG elements, and each grey-box building at or under 40. A unit test enforces both.
- **Nothing reaches AWS or `origin` without the owner.** No `git push`, no `terraform apply`, and no GitHub variable or environment changes, unless the owner says go in the thread. Tasks that need the owner are marked **(owner)**.
- **One commit per task.** Every task ends with exactly one commit, its last step, made only once that task's tests and checks pass. A task's commit holds only that task's work, so `git log` reads as the task list and any task can be reverted on its own. If review asks for a change to a finished task, fix it in a new commit that names the task (`fix(city): … (Task 8)`) rather than amending.
- **Commits** are conventional (`feat(city):`, `test(city):`, `ci:`, `infra:`, `docs:`) and end with the task number, e.g. `feat(city): isometric projection (Task 5)`.

## Review Focus

1. **The workspace move is invisible to the TCG.** After Tasks 1–2, `pnpm --dir frontend build` produces the same set of files in `frontend/out` (compare `find out -type f | sort` before and after) and the full TCG suite passes. → Task 2, Step 6.
2. **A click is not a drag.** A pointer that moves more than 6px between down and up pans the map and opens nothing, on mouse and on touch. → Task 7, Step 1; Task 12.
3. **Deep links on a static host.** Cold-loading `https://…/b/dns/` from S3 and CloudFront, not only from `serve`, shows the DNS panel, and closing it lands on `/` without a reload. → Task 10; Task 18, Step 3.
4. **A city-only commit does not redeploy the TCG**, and a change to `packages/concepts` deploys both. → Task 17, Step 3.
5. **The TCG's Terraform plan shows no changes** after the `project` tag variable is added. → Task 15, Step 4.

---

## Phase 1: Workspace

### Task 1: Root pnpm workspace

**Files:**
- Create: `package.json` (root, `"private": true`, `"packageManager": "pnpm@9.15.0"`, no dependencies), `pnpm-workspace.yaml` (`frontend`, `city`, `packages/*`)
- Move: `frontend/pnpm-lock.yaml` → `pnpm-lock.yaml` (regenerated at the root)
- Modify: `.github/workflows/quality.yml`, `.github/workflows/deploy.yml` (`cache-dependency-path: pnpm-lock.yaml`, with `pnpm install --frozen-lockfile` run at the root)
- Modify: `.gitignore` (root `node_modules`)

- [ ] **Step 1:** Record the TCG baseline: run `pnpm --dir frontend build`, then `find frontend/out -type f | sort > /tmp/out-before.txt`.
- [ ] **Step 2:** Add the root files and run `pnpm install` at the root. Confirm `pnpm --dir frontend test`, `lint`, `typecheck` and `build` still work unchanged, so the commands in `CLAUDE.md` do not change.
- [ ] **Step 3:** Point both workflows at the root lockfile. Run `actionlint` on both.
- [ ] **Step 4:** Run the full TCG gate: `format:check`, `lint`, `typecheck`, `test:coverage`, `build`, `test:e2e`. Expected: all green.
- [ ] **Step 5:** Commit: `ci: move pnpm to a root workspace (Task 1)`.

### Task 2: Extract `packages/concepts`

**Files:**
- Create: `packages/concepts/package.json` (`"name": "@devops/concepts"`, `"private": true`, with `"exports": { ".": "./src/index.ts" }`), `tsconfig.json`, `vitest.config.ts`, `src/index.ts`
- Move (`git mv`, contents unchanged): `frontend/src/types/concept.ts` → `packages/concepts/src/types.ts`; `frontend/src/data/conceptCards.ts` and `.test.ts` → `packages/concepts/src/`; `frontend/src/lib/filterCards.ts` and `.test.ts` → `packages/concepts/src/`
- Modify: `frontend/package.json` (`"@devops/concepts": "workspace:*"`), `frontend/next.config.mjs` (`transpilePackages: ["@devops/concepts"]`), and the importers listed by `grep -rln "conceptCards\|filterCards\|types/concept" frontend/src`

**Interfaces:**
- Produces: `@devops/concepts` exporting `ConceptCardData`, `ConceptComponentData`, `HowItWorksStep`, `conceptCards` and `filterCards`, with the same signatures as today.

- [ ] **Step 1:** `git mv` the files and add `src/index.ts` re-exports. The content-contract test may read files by path, so fix any paths it uses.
- [ ] **Step 2:** Rewrite the TCG imports to `@devops/concepts`. Leave no shim files behind.
- [ ] **Step 3:** Give `packages/concepts` its own `test` script and an 85/85/80/85 coverage threshold, the same bar as the TCG.
- [ ] **Step 4:** Check `frontend/vitest.config.ts` coverage `include` globs. The moved files leave the TCG's denominator, and the thresholds must still pass.
- [ ] **Step 5:** Run the package tests and the full TCG gate.
- [ ] **Step 6: Review Focus 1.** Rebuild the TCG and `diff` its file list against `/tmp/out-before.txt`. Expected: identical names. Hashed chunk names may differ; compare with the hash stripped.
- [ ] **Step 7:** Commit: `refactor: share concept data as @devops/concepts (Task 2)`.

### Task 3: Scaffold the `city/` app

**Files:**
- Create: `city/package.json` (scripts mirroring `frontend/`: `dev` on port 3001, `build`, `lint`, `typecheck`, `format:check`, `test`, `test:coverage`, `test:e2e`), `next.config.mjs` (`output: "export"`, `trailingSlash: true`, `transpilePackages`), `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `vitest.setup.ts`, `playwright.config.ts` (projects `chromium` and `mobile` 320×700; serves `city/out` on `:4174`), `serve.json`
- Create: `city/src/app/layout.tsx`, `page.tsx`, `globals.css`
- Create: `city/public/fonts/` (one OFL monospace font as WOFF2, plus its `OFL.txt`), `city/public/fonts/ATTRIBUTION.md`
- Create: `city/csp.test.ts`, copied in spirit from `frontend/csp.test.ts`: the built HTML needs nothing the CSP forbids

**Interfaces:**
- Produces: token block `:root { --paper, --paper-2, --ink, --ink-soft, --outline, --grid, --shadow, --accent, --district-relay, --district-medina, --district-castle, --district-quay, --district-harbour, --district-village }`, mapped in Tailwind to `bg-paper`, `text-ink`, `border-outline` and so on. Values are chosen fresh: a warm cream ground, a dark warm-brown outline, one pastel per district.

- [ ] **Step 1:** Write a failing smoke test: `page.tsx` renders a heading named "DevOps City".
- [ ] **Step 2:** Scaffold until `pnpm --dir city test`, `typecheck`, `lint` and `build` pass.
- [ ] **Step 3:** Add the font and the `@font-face` rule. Add a unit test asserting that `globals.css` names no `http` URL.
- [ ] **Step 4:** Add an e2e smoke test on both projects: the page loads, the heading is visible, and there is no horizontal overflow at 320px.
- [ ] **Step 5:** Commit: `feat(city): scaffold the DevOps City static app (Task 3)`.

### Task 4: CI runs every workspace member

**Files:**
- Modify: `.github/workflows/quality.yml` (the frontend job becomes a matrix over `frontend` and `city`, plus a `packages/concepts` test step; Playwright browsers are installed once per matrix leg)

- [ ] **Step 1:** Change the job to a matrix and run `actionlint`.
- [ ] **Step 2:** Run each leg's commands locally to prove they pass.
- [ ] **Step 3:** Commit: `ci: run the quality gate for the city and shared package (Task 4)`.

---

## Phase 2: Grey-box city

### Task 5: Isometric projection

**Files:**
- Create: `city/src/lib/iso.ts`, `iso.test.ts`

**Interfaces:**
- Produces: `type TilePoint = { col: number; row: number }`; `TILE_W = 64`, `TILE_H = 32`; `toScreen(p: TilePoint): { x: number; y: number }` (`x = (col - row) * TILE_W / 2`, `y = (col + row) * TILE_H / 2`); `toTile(x, y): TilePoint` (the inverse); `depthKey(p: TilePoint, footprint: {cols, rows}): number`, where a larger key paints later; `worldBounds(points): { minX, minY, maxX, maxY }`.

- [ ] **Step 1:** Write the failing tests: the origin maps to `(0,0)`; `toTile(toScreen(p))` round-trips for a grid of points; a building at `(5,5)` paints after one at `(4,4)`; a 2×2 footprint sorts by its front corner.
- [ ] **Step 2:** Implement and pass.
- [ ] **Step 3:** Commit: `feat(city): isometric projection (Task 5)`.

### Task 6: Districts, placements and the layout contract

**Files:**
- Create: `city/src/data/districts.ts`, `placements.ts`, `buildings.ts` (`BUILDING_KINDS`), `layout.test.ts`

**Interfaces:**
- Produces: `DistrictId = "relay" | "medina" | "castle" | "quay" | "harbour" | "village"`; `District { id, title, culture, blurb, origin: TilePoint, size: {cols, rows}, colorToken }`; `Placement { conceptId, district, tile, footprint: {cols, rows}, building: BuildingKind, facing?: "left" | "right" }`; `placementFor(id)`; `conceptsIn(district)`, ordered by placement order, which is also the district Previous/Next order.

- [ ] **Step 1:** Write the failing contract tests:
  - every `conceptCards` id is placed exactly once, and no unknown id is placed;
  - every placement lies inside its district's rectangle, and no two footprints overlap;
  - no two districts overlap, and there is at least a one-tile road between neighbours;
  - every `building` is in `BUILDING_KINDS`;
  - each district's set of concepts matches the spec's table (Relay 8, Medina 10, Castle 14, Quay 9, Harbour 5, Village 3).
- [ ] **Step 2:** Fill in the data from the spec's building table. Lay the districts out on a world grid of about 48×48 tiles. Leave the open plots the spec reserves for later districts.
- [ ] **Step 3:** Run the task's tests. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): district layout for all 49 concepts (Task 6)`.

### Task 7: Camera

**Files:**
- Create: `city/src/lib/camera.ts`, `camera.test.ts`, `city/src/components/useCamera.ts`

**Interfaces:**
- Produces: `Camera { x: number; y: number; zoom: number }`; `MIN_ZOOM = 0.35`, `MAX_ZOOM = 2.5`; `panBy(c, dx, dy, bounds, viewport)`; `zoomAt(c, factor, screenPoint, bounds, viewport)`, which keeps the point under the cursor fixed; `fit(bounds, viewport, padding)`; `focus(c, worldPoint, viewport, panelInset)`, which centres a building in the part of the screen the panel leaves visible; `isClick(down, up)`, true when the pointer moved 6px or less. `useCamera` wires pointer events (one-pointer pan, two-pointer pinch), `wheel` (zoom at the cursor, `passive: false` only on the map), and keys (`+`, `-`, arrows, `0` to fit) while the map has focus.

- [ ] **Step 1:** Write the failing tests: zoom clamps at both ends; `zoomAt` keeps the anchor fixed to within 0.5px; panning cannot push the world fully off screen; `fit` contains `worldBounds` at the 320×700 and 1440×900 viewports; `isClick` is false at 7px. This covers Review Focus 2.
- [ ] **Step 2:** Implement the pure functions, then the hook. Fly-to animates the transform with CSS `transition` on `transform`, and the transition is zeroed under reduced motion.
- [ ] **Step 3:** Run the task's tests. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): pan and zoom camera (Task 7)`.

### Task 8: Draw the world

**Files:**
- Create: `city/src/components/CityMap.tsx`, `Ground.tsx`, `DistrictIsland.tsx`, `GreyBuilding.tsx`, `BuildingLabel.tsx`, plus tests for each

**Interfaces:**
- Produces: `<CityMap selectedId? onSelect(id) />`. One `<svg role="application" aria-label="DevOps City map">` holds one world `<g>`. Each building is a `<g role="button" tabIndex={0} aria-label={title} data-building={id} aria-pressed={selected}>`. Buildings are sorted by `depthKey`. Enter and Space select. Labels show at `zoom >= 0.8` or when a building is hovered, focused or selected.

- [ ] **Step 1:** Write the failing tests: 49 elements with `role="button"`, each named after its card title; DOM order equals depth order; Enter on one calls `onSelect` with its id; a selected building has `aria-pressed="true"`.
- [ ] **Step 2:** Implement. A grey building is an iso box with a roof whose height varies with `building` kind, filled with the district token. Ground is the tile diamond, roads and water as a few large paths rather than one path per tile.
- [ ] **Step 3:** Add the budget test: render `<CityMap />`, count `svg *`, and expect at most 8,000 in the world and at most 40 inside any `[data-building]`.
- [ ] **Step 4:** Run the task's tests. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(city): grey-box world with clickable buildings (Task 8)`.

### Task 9: Building panel

**Files:**
- Create: `city/src/components/BuildingPanel.tsx`, `HowItWorksStepper.tsx`, `Dialog.tsx` (city-local; same behaviour as the TCG's `Dialog`, which is not shared yet), plus tests for each
- Create: `city/src/components/CityShell.tsx` (top bar, map, panel; owns `selectedId`)

**Interfaces:**
- Produces: `<BuildingPanel concept district onClose onPrev onNext />`. At 1024px and wider it is a right-hand `<aside aria-labelledby>` beside the map. Below 1024px it is a bottom sheet rendered through `Dialog`. It shows the title, a district chip, the definition, keywords as a list, components as a definition list, and the how-it-works steps with Back and Next. Its own Previous/Next walk `conceptsIn(district)` and wrap.

- [ ] **Step 1:** Write the failing tests: every section renders for DNS; Previous/Next wrap within Relay Bazaar; Escape and the close button call `onClose`; the stepper starts at step 1 and stops at the last step.
- [ ] **Step 2:** Implement. On select, the shell calls `camera.focus` so the building is not hidden under the panel. On close, focus returns to the building's `<g>`.
- [ ] **Step 3:** Run the task's tests. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): building information panel (Task 9)`.

### Task 10: A URL for every building

**Files:**
- Create: `city/src/app/b/[id]/page.tsx` (`generateStaticParams` over `conceptCards`, with `dynamicParams = false`)
- Modify: `CityShell.tsx` (the initial selection comes from the route; selecting and closing use `history.pushState` and `replaceState`, with no remount)

- [ ] **Step 1:** Write the failing tests: rendering the page for `dns` opens the shell with DNS selected, and an unknown id 404s at build time, because it is not generated.
- [ ] **Step 2:** Implement. Each page sets its own `<title>`, "DNS · DevOps City", and its description from the card's definition.
- [ ] **Step 3:** Run the task's tests. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): deep links to every building (Task 10)`.

### Task 11: Directory and search

**Files:**
- Create: `city/src/components/Directory.tsx`, `CitySearch.tsx`, plus tests for each

- [ ] **Step 1:** Write the failing tests: the directory lists six districts and 49 links in total; typing "gate" narrows results using `filterCards`, and the count is a polite live region; choosing a result selects that building and moves the camera to it.
- [ ] **Step 2:** Implement. On desktop the directory is a left rail; on a phone it opens from a top-bar button in `Dialog`. Every control is at least 44px.
- [ ] **Step 3:** Run the task's tests. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): district directory and search (Task 11)`.

### Task 12: End-to-end suite

**Files:**
- Create: `city/e2e/map.spec.ts`, `panel.spec.ts`, `deeplink.spec.ts`, `directory.spec.ts`, `a11y.spec.ts`, `perf.spec.ts`
- Add dev dependency: `@axe-core/playwright` (city only)

- [ ] **Step 1:** Write the specs, each run on `chromium` and `mobile`:
  - 49 building buttons are visible after "fit"; a click or tap opens the panel with the matching heading; Escape closes it and focus returns to the building.
  - A 20px drag that starts on a building pans the map and does not open it (Review Focus 2). Use `page.mouse` on desktop and dispatched touch pointer events on mobile.
  - A two-finger pinch zooms on mobile.
  - `/b/dns/` cold-loads with DNS open; closing it leaves the URL at `/`; the browser's back button reopens DNS.
  - The directory reaches all 49 buildings with the keyboard alone.
  - axe finds no serious or critical violations on `/` and `/b/dns/`.
  - There is no horizontal overflow at 320px.
  - Under `reducedMotion: "reduce"`, the world `<g>` has no running transition.
  - Perf: with CDP `Emulation.setCPUThrottlingRate` at 4 on `mobile`, a scripted 2-second pan averages at least 30fps, measured with `requestAnimationFrame` deltas in the page. Mark this one `@slow` so it can be skipped locally.
- [ ] **Step 2:** Build, then run `pnpm --dir city test:e2e`. Fix whatever fails.
- [ ] **Step 3:** Commit: `test(city): end-to-end coverage for the grey-box city (Task 12)`.

### Task 13: Grey-box review **(owner)**

- [ ] **Step 1:** Run `pnpm --dir city build`, serve `city/out`, and take screenshots at 320×700 and 1440×900 with deviceScaleFactor 2. Post them in the thread.
- [ ] **Step 2:** The owner reviews the layout, district sizes and feel.
- [ ] **Step 3:** Apply the review's layout changes (usually `placements.ts` and `districts.ts`), rerun the city's unit and e2e suites, and save the approved screenshots under `docs/superpowers/assets/devops-city/greybox-*.png`.
- [ ] **Step 4:** Commit: `feat(city): apply grey-box review (Task 13)`.

---

## Phase 3: Go live

### Task 14: Widen the AWS roles **(owner)**

The roles are managed outside this repo, so the owner makes this change. Approved in the thread on 2026-12-15.

- [ ] **Deploy role:**
  - **S3:** add the city site bucket (`$CITY_SITE_BUCKET_NAME` and `/*`) wherever the TCG bucket is named: bucket create and configure (versioning, encryption, public-access block, ownership controls, policy, tagging) and object get, put, delete and list.
  - **State:** add the key `city-prod/terraform.tfstate` wherever `prod/terraform.tfstate` is named.
  - **CloudFront:** create, update and tag a distribution, an origin access control and a response-headers policy, and create and get invalidations. Use `distribution/*` or a tag condition.
  - **ACM (us-east-1):** request, describe, list, tag and delete a certificate.
  - **Route 53:** allow record changes in the `nghuy.link` zone for `devops-city.nghuy.link` and its `_*.devops-city.nghuy.link` validation record.
  - **OIDC trust:** no change, because the city deploys from this repo's `main` through the existing `production` environment.
- [ ] **Plan role:** read access to the same resources and the `city-prod/` state key. Nothing is needed if it already has ReadOnlyAccess.
- [ ] **GitHub:** add repository variables `CITY_SITE_BUCKET_NAME` (globally unique, for example `devops-city-prod-site-<account-id>`) and `CITY_SITE_DOMAIN` = `devops-city.nghuy.link`.
- [ ] **Record it:** once the owner confirms, add a "DevOps City" part to `infra/README.md` → "GitHub Configuration" listing the two new variables and the permissions above, so the requirement lives in the repo even though the roles do not.
- [ ] **Commit:** `docs: record the DevOps City role and variable requirements (Task 14)`.

### Task 15: Let the modules name their project

**Files:**
- Modify: `infra/modules/domain/{main,variables}.tf`, `infra/modules/frontend/{main,variables}.tf` (new `variable "project" { default = "DevOps TCG" }`, which replaces the hard-coded `Project` tag)
- Modify: `infra/modules/*/tests/*.tftest.hcl` (assert that the default tag is unchanged and that an override applies)

- [ ] **Step 1:** Write the failing `tftest` cases.
- [ ] **Step 2:** Implement, then run `terraform -chdir=infra/modules/frontend test` and the same for `domain`, plus `fmt`, `tflint` and `checkov`.
- [ ] **Step 3: Review Focus 5.** The TCG's plan must show no changes. `terraform -chdir=infra/envs/prod validate` passes now, and the plan job in `quality.yml` confirms it on the first push.
- [ ] **Step 4:** Commit: `infra: make the project tag a module input (Task 15)`.

### Task 16: `infra/envs/city-prod`

**Files:**
- Create: `infra/envs/city-prod/{backend,main,variables,outputs,versions}.tf`, `terraform.tfvars.example`, `tests/city-prod.tftest.hcl`

**Interfaces:**
- Produces: the same shape as `envs/prod`, with `name_prefix = "devops-city-prod"`, `site_domain` defaulting to `devops-city.nghuy.link`, `project = "DevOps City"`, and backend key `city-prod/terraform.tfstate`. Outputs are `site_bucket_name`, `distribution_id` and `site_url`.

- [ ] **Step 1:** Write a `tftest` with mock providers that asserts: the certificate's domain is `devops-city.nghuy.link`; the A and AAAA records are named the same; the bucket and distribution carry `Project = "DevOps City"`; `site_url` is `https://devops-city.nghuy.link`.
- [ ] **Step 2:** Implement by copying `envs/prod` and changing the defaults. Run `init -backend=false`, `validate`, `test`, `tflint` and `checkov`.
- [ ] **Step 3:** Extend `quality.yml`'s Terraform job to cover the new root, including a plan job when `infra/envs/city-prod/**` or `infra/modules/**` changes.
- [ ] **Step 4:** Commit: `infra: add the DevOps City production root (Task 16)`.

### Task 17: `deploy-city.yml`

**Files:**
- Create: `.github/workflows/deploy-city.yml`
- Modify: `.github/workflows/deploy.yml` (add `paths` so it ignores `city/**` and `infra/envs/city-prod/**`)

- [ ] **Step 1:** Mirror `deploy.yml` stage for stage: `preflight` (checks the `CITY_*` variables and the role ARN), `city` (pnpm gate, then upload `city/out` as `static-export`), `deploy` (protected `production` environment, OIDC, apply in `infra/envs/city-prod`, check `site_url` against `CITY_SITE_DOMAIN`, sync, invalidate, smoke `https://devops-city.nghuy.link/` and `/b/dns/`), and `notify`. Use concurrency group `deploy-city-production`.
- [ ] **Step 2:** Triggers: push to `main` on `city/**`, `packages/**`, `infra/envs/city-prod/**`, `infra/modules/**` and the workflow file itself, plus `workflow_dispatch`.
- [ ] **Step 3: Review Focus 4.** Write `city/deploy.test.ts` in the style of `frontend/deploy.test.ts`. It parses both workflows and asserts the path filters: a city-only path triggers only the city deploy, and `packages/concepts/**` triggers both.
- [ ] **Step 4:** Run `actionlint` on all three workflows and `pnpm --dir city exec vitest run deploy.test.ts`.
- [ ] **Step 5:** Commit: `ci: deploy DevOps City from main (Task 17)`.

### Task 18: First deploy **(owner go-ahead)**

- [ ] **Step 1:** Confirm that Task 14 is done and that the full local gate for both apps and every Terraform root is green.
- [ ] **Step 2:** Ask the owner in the thread for the go-ahead to push `main`. The push deploys both the city (new) and the TCG (shared package changed). Tasks 1–17 are already one commit each, so the push is the whole list in order.
- [ ] **Step 3:** After the deploy: the certificate validates, `https://devops-city.nghuy.link/` returns 200 with the CSP header, `/b/dns/` cold-loads with the panel open (Review Focus 3), and `https://tcg.nghuy.link/` is unchanged.
- [ ] **Step 4:** Update the docs: a city section in `docs/architecture.md`, the city root and its teardown in `infra/README.md`, and a City section in `CLAUDE.md` covering workspace commands, the layout contract and the SVG budget.
- [ ] **Step 5:** Commit: `docs: document DevOps City (Task 18)`, then push it with the owner's same go-ahead so the docs ship with the release.

---

## Later phases (own spec and plan each)

- **Phase 4: art, one district per PR.** A building kit from shared iso primitives (box, gable, dome, arch, tiered roof), and one component per `BuildingKind`. Helmsman Harbour goes first as the style pilot and needs the owner's sign-off before the other five districts. The element budget rises to about 120 per building. Reference photos are gathered per district first, and only civic and domestic buildings are drawn.
- **Phase 5: life and polish.** Packets moving along roads and boats in the harbour (CSS `offset-path`, stopped under reduced motion), a three-step first-visit tour, a night theme token block, and the PWA from the TCG's `build-sw.mjs` pattern on the city's own scope. Then a review point: keep the TCG, or redirect it to the city with a CloudFront Function.
- **Phase 6: game layer (optional).** A walking character, a passport of visited buildings (needs the owner's yes on browser storage), and guided routes such as "follow one request from DNS to a pod".
