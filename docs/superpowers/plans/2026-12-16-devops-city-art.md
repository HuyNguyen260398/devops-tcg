# DevOps City District Art: Implementation Plan (Phase 4, Harbour Pilot)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Status (2026-12-16):** the owner approved the pilot approach. Tasks 1–12
> are done and the pilot PR is waiting on the owner's style sign-off.

**Goal:** Replace Helmsman Harbour's five grey blocks with drawn Cycladic
harbour buildings, using a shared iso art kit that the other five districts
will reuse. Leave every other district on the grey fallback, and change
nothing a user can click, tab to or deep-link.

**Architecture:** `GreyBuilding` splits into `BuildingShell`, which keeps
the interactive wrapper, and an art child. A `BUILDING_ART` registry maps a
concept id to its art component, and an id with no entry falls back to the
grey block. The art is composed from `city/src/art/kit.ts`: pure geometry in
plot-local units built on `lib/iso.ts`. Colours come from new `--harbour-*`
tokens.

**Spec:** `docs/superpowers/specs/2026-12-16-devops-city-art-design.md`

## Global Constraints

Everything in the Phases 1–3 plan's Global Constraints still holds, with these
changes and additions:

- **Budget.** Each drawn building has at most **120** SVG elements, and a
  grey fallback building at most 40. The whole map stays at or under 8,000.
  `e2e/perf.spec.ts` (30fps on a 4× throttled phone) stays green after every
  task.
- **Nothing a user touches changes.** Every existing `city/` unit and e2e
  test passes unmodified after Task 3. Accessible names, `aria-pressed`,
  keyboard selection, labels, deep links and the panel are untouched. Art is
  `aria-hidden`.
- **Colour from tokens, enforced.** Art uses only `var(--…)`, `none` or
  `currentColor` for `fill` and `stroke`, and a test fails on anything else.
- **Original art, grounded.** Reference links go in `references.md` before
  drawing, and nothing is traced or copied from them or from
  designed-to-scale. No sacred buildings and no people.
- **Branches and PRs.** Work goes on a branch, and the owner merges the PR.
  The owner chose PRs over pushing `main` for the City work (2026-12-16).
  A merge touching `city/**` deploys the city. One that also touches
  `docs/**` re-runs the TCG deploy too, which changes nothing there.
- **One commit per task,** conventional, ending `(Task N)`, made only when
  that task's tests pass.

## Review Focus

1. **The split is invisible.** After Task 3, the city's whole unit and e2e
   suite passes with no test edited. → Task 3.
2. **Budget and frame rate.** The harbour's buildings stay within the
   120-element budget, and the perf spec passes. → Tasks 6–11.
3. **Style sign-off.** The owner approves the harbour screenshots before any
   other district starts. → Task 12. _(owner)_

---

### Task 1: Harbour references

**Files:**

- Create: `docs/superpowers/assets/devops-city/references.md`

- [ ] **Step 1:** Add a "Helmsman Harbour" section. List the three links in
      the spec, plus any more found, each with one line on what it shows. Add
      shape notes in words: flat roofs with a parapet, the outside stair, the
      syrma door at sea level, the caïque's raised bow and wheelhouse, the
      quay's bollards and steps. Add a line naming what is excluded: churches
      and blue domes.
- [ ] **Step 2:** Commit: `docs(city): harbour reference sheet (Task 1)`.

### Task 2: Harbour palette tokens

**Files:**

- Modify: `city/src/app/globals.css` (`--harbour-wall`, `--harbour-trim`, `--harbour-accent`, `--harbour-stone`, `--harbour-sea`, `--harbour-sea-deep`)
- Modify: `city/src/app/globals.test.ts`

- [ ] **Step 1:** Write the failing test. Parse the token block, and expect
      every `--harbour-*` token to exist and to have at least 3:1 contrast
      against `--ink`, the outline colour. The test computes relative luminance
      itself, with no new dependency.
- [ ] **Step 2:** Pick the values (whitewash, Aegean blue, ochre, warm
      stone, two sea tones) against the cream paper. Run the test. Expected:
      PASS.
- [ ] **Step 3:** Commit: `feat(city): harbour palette tokens (Task 2)`.

### Task 3: Split the building shell from its drawing

**Files:**

- Create: `city/src/components/BuildingShell.tsx`, `city/src/art/GreyArt.tsx`, `city/src/art/registry.ts`
- Modify: `city/src/components/CityMap.tsx`, `GreyBuilding.tsx` (becomes a thin re-export or is removed), `BuildingLabel` (takes `topHeight`)

**Interfaces:**

- `ArtProps = { plot: PlotFrame; district: District }`. `PlotFrame` holds
  the four ground corners, the centre, and `unit` (the screen size of one
  tile edge in x and y).
- `ArtComponent = ComponentType<ArtProps> & { topHeight: number }`.
- `BUILDING_ART: Partial<Record<string, ArtComponent>>`.
  `artFor(id)` returns the entry or `GreyArt`.

- [ ] **Step 1:** Move the wrapper (role, name, `aria-pressed`, keyboard,
      ring, shadow, label) into `BuildingShell`. Move the polygons into
      `GreyArt`. `GreyArt.topHeight` is today's `shape.height + roofRise`, and
      `artFor` returns it for every id.
- [ ] **Step 2:** Run the whole city suite: `pnpm --dir city test`, then
      `build` and `test:e2e`. Expected: PASS with no test edited. The
      per-building budget stays at 40 because nothing is drawn yet.
- [ ] **Step 3:** Commit: `refactor(city): separate the building shell from its art (Task 3)`.

### Task 4: The iso art kit

**Files:**

- Create: `city/src/art/kit.ts`, `city/src/art/kit.test.ts`, `city/src/art/Kit.tsx`, `city/src/art/Kit.test.tsx`

**Interfaces:**

- Geometry, in plot-local units (x and y in tiles across the 2×2 plot,
  z in tile heights): `box`, `parapet`, `gable`, `hip`, `cylinder`,
  `opening` (a door, window or arch on a named face), `stair` (on a face),
  `awning`, and `hull` (a boat, with length, beam and sheer).
- Each returns screen-space polygons or path strings, tagged with the face
  (`left`, `right` or `top`) they belong to.
- `Kit.tsx` renders them with the classes `face-left`, `face-right`,
  `face-top`, `outline` and `detail`.

- [ ] **Step 1:** Write the failing tests:
  - a unit `box` at the origin matches `lib/iso.ts`'s tile corners;
  - every primitive's points stay inside the plot's screen bounds for inputs
    in its documented range, and throw outside that range;
  - `opening` on the left face lies within that face's polygon.
- [ ] **Step 2:** Implement the kit. Add the shading classes to
      `globals.css`, built from the existing `.shade-left` and `.shade-right`.
      Add `.detail`, hidden below a zoom band (Task 5).
- [ ] **Step 3:** Run the kit tests. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): iso art kit (Task 4)`.

### Task 5: Zoom bands and the art contract

**Files:**

- Modify: `city/src/components/CityMap.tsx` (`data-zoom-band="far|mid|near"` on the world, from the camera's zoom: below 0.6, 0.6–1.6, and 1.6 and up)
- Modify: `city/src/app/globals.css` (`.city-world[data-zoom-band="far"] .detail { display: none }`)
- Modify: `city/src/components/CityMap.test.tsx` (budget split: drawn buildings ≤ 120, grey ≤ 40)
- Modify: `city/src/data/layout.test.ts` (every concept is in `BUILDING_ART` or in an explicit `GREY_FALLBACK` list, never both)
- Create: `city/src/art/art.test.tsx` (token-only colours across all registered art)

- [ ] **Step 1:** Write the failing tests:
  - the zoom band attribute follows the zoom;
  - the token-only scan rejects a fake art component with a hex fill;
  - the layout contract fails when a concept is in neither list.
- [ ] **Step 2:** Implement. `GREY_FALLBACK` lists all 49 ids for now.
- [ ] **Step 3:** Run the city unit suite. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): zoom bands and the art contract (Task 5)`.

### Task 6: Harbour ground and waterline

**Files:**

- Modify: `city/src/components/DistrictIsland.tsx` (a district may draw ground features, through `DISTRICT_GROUND[id]`)
- Create: `city/src/art/harbour/Ground.tsx`
- Modify, only if needed: `city/src/data/placements.ts` (move the node berth and the pod's boat to the front-edge plots)

- [ ] **Step 1:** Write the failing test: the harbour island renders a sea
      path along its front edge and a quay wall above it, in fewer than 12
      elements.
- [ ] **Step 2:** Implement. If the berth and the boat move, the layout
      contract must still pass unedited. If it can't, the water is drawn inside
      those two plots instead, and the commit message says so.
- [ ] **Step 3:** Run the unit tests and the layout contract. Expected:
      PASS.
- [ ] **Step 4:** Commit: `feat(city): harbour waterline (Task 6)`.

### Tasks 7–11: The five harbour buildings

Each task follows the same steps, with one file and one test file under
`city/src/art/harbour/`, one registry line, and the id removed from
`GREY_FALLBACK`.

| Task | Component            | Concept                 | Drawing (from the spec)                                                          |
| ---- | -------------------- | ----------------------- | -------------------------------------------------------------------------------- |
| 7    | `HarbourMasterHouse` | `kubernetes-cluster`    | Two stepped cubes, outside stair, roof terrace, flagpole, balcony to the bay     |
| 8    | `QuayBerth`          | `kubernetes-node`       | Stone quay slab, bollards, steps to the water, syrma boathouse with a blue door  |
| 9    | `CaiqueAtBerth`      | `kubernetes-pod`        | Caïque stern-first to a bollard, wheelhouse, two crates on deck                  |
| 10   | `Boatyard`           | `kubernetes-replicaset` | Slipway, three identical hulls on cradles (one half-painted), open shed          |
| 11   | `ShipwrightsOffice`  | `kubernetes-deployment` | Low whitewashed house, big window with a drafting table, rolled plan by the door |

- [ ] **Step 1:** Write the failing test:
  - the component renders inside the 120-element budget;
  - it uses only token colours;
  - its `topHeight` is at or above its highest point;
  - its `.detail` group exists.
- [ ] **Step 2:** Draw it from kit primitives only. Look at it in the dev
      server at zoom 0.6, 1.0 and 2.0. Check it is legible at the far band with
      `.detail` hidden.
- [ ] **Step 3:** Run the unit suite, then `build`, `test:e2e`, and the perf
      spec. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): draw the <landmark> (Task N)`.

### Task 12: Review screenshots and the pilot PR (owner)

**Files:**

- Create: `city/e2e/art.spec.ts` (every harbour building holds more than 40 elements; saves screenshots)
- Create: `docs/superpowers/assets/devops-city/harbour-*.png` (at 1x: desktop at zoom 0.6, 1.0 and 2.0, a 320px phone, and the Cluster panel open)

- [ ] **Step 1:** Write the spec, run it, and copy the screenshots into
      `assets/`. Check them by eye at 320px and on desktop.
- [ ] **Step 2:** Run the full gate: city unit tests with coverage, lint,
      typecheck, format, build, e2e including axe and perf, and the TCG's suite
      as a regression check.
- [ ] **Step 3:** Commit: `test(city): harbour art review shots (Task 12)`.
      Push the branch and open the PR with the screenshots inline.
- [ ] **Step 4:** _(owner)_ The owner reviews the style. Changes come back
      as `fix(city): … (Task N)` commits. Once the owner signs off, they merge
      it, which deploys the city, and the next district's plan starts from the
      "After the pilot" list in the spec.
