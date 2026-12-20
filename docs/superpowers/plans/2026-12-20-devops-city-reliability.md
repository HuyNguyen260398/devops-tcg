# Reliability District Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the eight reliability concepts to both apps, on a city grid grown to 11x7.

**Architecture:** Task 1 grows the grid with parks on every spare cell. Tasks 2 to 9 each add one concept end to end: card, artwork, placement, building, tests. Task 2 also introduces the `alpine` district and the `RELIABILITY` category.

**Tech Stack:** Next.js 14, React 18, TypeScript, Vitest, Playwright, SVG, cwebp.

**Spec:** `docs/superpowers/specs/2026-12-20-devops-city-reliability-design.md`

Execution: in this session, task by task, as Huy asked ("write the plan and start building").

## Global Constraints

- One commit per task, on `main`, never pushed. Every commit passes on its own.
- Copy budget: definition <= 200 characters, component name <= 40, component <= 130, step <= 150, card <= 960.
- Landmark <= 48 characters; district blurb <= 140.
- Building art: theme tokens only, <= 120 elements, small parts in `.detail`, a `top` its label clears, nothing outside the plot.
- Map <= 8,000 elements; 30fps panning on the throttled phone.
- No new dependencies. No sacred buildings.
- Sketch: `0 0 278 220`, content inside x 38..240 and y 19..201. WebP: 2400x1350, subject inside x 574..1826.

## Review Focus

- A deep link to a new building (`/b/rto-rpo/`) opens its card: the directory and deep-link e2e cover every id; `art.spec.ts` opens `/b/high-availability/`.
- The sixth filter chip is reachable at 1024px, not only 1280px: Task 2 adds the 1024px case.
- Two same-style buildings side by side after any commit: Task 1 makes the neighbour test compare cells.
- A park tree or lamp hidden on the new columns: the existing lot and street tests run over the new grid.
- The whole-city view on a wide screen still shows every building: checked by screenshot in Task 1.

---

### Task 1: Grow the city to 11x7

**Files:**
- Modify: `city/src/data/cityGrid.ts`, `city/src/data/layout.test.ts`, `CLAUDE.md`
- Modify where a test names a tile of the old square: `city/e2e/perf.spec.ts`, `city/e2e/avatar.spec.ts`, unit tests the run reports

**Interfaces:**
- Produces: `CELLS = { cols: 11, rows: 7 }`, `SQUARE_CELLS.col = 4`, `PARK_CELLS` whose spare entries are listed last, in the order Tasks 2 to 9 remove them from the front of that group.

- [ ] Change the neighbour test to look cells up by grid position, for offsets (1,0), (0,1), (1,1) and (1,-1); add `expect(CITY_SIZE).toEqual({ cols: 36, rows: 24 })` and `expect(SPAWN)` at (18, 12). Run `pnpm --dir city test`; the size test fails.
- [ ] Set `COL_LANES` to `0,0,2,0,2,1,1,2,0,2,0,0` and the 19 parks from the spec.
- [ ] Run the city's unit tests, then fix only tests that hard-code old tiles.
- [ ] Update the grid description in `CLAUDE.md`.
- [ ] Run the city gate (below), look at the whole city at 1280px and 320px, commit `feat(city): grow the city by a column of blocks on each side`.

### Task 2: High Availability, with the district and category

**Files:**
- Create: `city/src/art/alpine/parts.tsx`, `city/src/art/alpine/WatchHouse.tsx`, `packages/concepts/images/high-availability-{thumbnail.webp,sketch.svg}`
- Modify: the per-topic files below, plus `city/src/data/districts.ts`, `city/src/app/globals.css`, `city/tailwind.config.ts`, `city/src/art/registry.ts` (`DRAWN_DISTRICTS` gains `alpine`), `frontend/src/components/AppHeader.tsx` if the chips need it

**Interfaces:**
- Produces, from `parts.tsx`: `chalet(frame, block, opts)` and `<ChaletParts>` (stone base, timber walls, wide low gable roof with stones), and `<Shadow points>`.

- [ ] Add the failing tests: the card's content contract, `["alpine", 1]` in the district counts, `RELIABILITY: ["alpine"]` in the homes table, an `ALPINE` list in `art.spec.ts`, and the chip-row test at 1024px as well as its current width.
- [ ] Follow the per-topic steps.

### Tasks 3 to 9: one topic each

| Task | Id | Art file, export | Contract the card test pins |
|---|---|---|---|
| 2 | `high-availability` | `WatchHouse.tsx`, `WATCH_HOUSE` | definition: uptime, brief failover; names Multi-AZ; 99.99% |
| 3 | `fault-tolerance` | `StiltGranary.tsx`, `STILT_GRANARY` | no visible interruption; refers to #050; six copies, three AZs |
| 4 | `redundancy` | `TwinMills.tsx`, `TWIN_MILLS` | single point of failure; shared dependency |
| 5 | `disaster-recovery` | `RescueStation.tsx`, `RESCUE_STATION` | all four strategies, in order; a restore test |
| 6 | `rto-rpo` | `DialTower.tsx`, `DIAL_TOWER` | RTO is downtime, RPO is data; refers to #053 |
| 7 | `graceful-degradation` | `LanternInn.tsx`, `LANTERN_INN` | reduced, not failed; timeout; circuit breaker |
| 8 | `self-healing` | `RoofMender.tsx`, `ROOF_MENDER` | health check; replace; hides a recurring fault |
| 9 | `blast-radius` | `SpacedBarns.tsx`, `SPACED_BARNS` | account, cell, AZ; shared dependency widens it |

Building kind and landmark come from the spec's table.

**Per-topic files:**
- `packages/concepts/src/conceptCards.ts`, `conceptCards.test.ts`, `index.ts` (count comment), `images/*`, `images/ATTRIBUTION.md`
- `frontend/e2e/{concept-deck,card-explorer,loading-intro}.spec.ts`, `frontend/src/app/page.test.tsx`, `frontend/src/components/{ConceptDeck,ConceptExplorer}.test.tsx`
- `city/src/data/placements.ts`, `cityGrid.ts`, `layout.test.ts`, `city/src/art/registry.ts`, `city/e2e/{art,map,directory}.spec.ts`, `city/src/components/Directory.test.tsx`, `city/src/app/b/[id]/page.tsx`, `city/README.md`, `CLAUDE.md`

**Per-topic steps:**
- [ ] Add the card's content test and raise the counts; run `pnpm --dir packages/concepts test`; it fails.
- [ ] Write the card, checking any AWS claim against AWS documentation.
- [ ] Draw the sketch and the neon scene; render with headless Chromium and `cwebp`; add the attribution.
- [ ] Remove the next spare park, add the placement line, draw the building, register it.
- [ ] Run the gate; look at the card at 320px and 480px in both themes, and at the building on the map.
- [ ] Commit `feat: add the <Title> concept and its <building>`.

## The gate

```bash
pnpm --dir packages/concepts format:check && pnpm --dir packages/concepts typecheck && pnpm --dir packages/concepts test
for app in frontend city; do
  pnpm --dir $app format:check && pnpm --dir $app lint && pnpm --dir $app typecheck && pnpm --dir $app test:coverage && pnpm --dir $app build && pnpm --dir $app test:e2e
done
```

Expected: every command exits 0. Run the timing-sensitive `@slow` specs with nothing else running.
