# DevOps City Desert Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Surround DevOps City with desert, mesas and mountain ranges, with one highway running north-west to south-east through town.

**Architecture:** Pure data in `city/src/lib/outskirts.ts` (highway, seeded landforms, scrub, poles); SVG art in `city/src/art/town/Outskirts.tsx`, drawn in two passes around the city in `CityMap`.

**Tech Stack:** Next.js 14, React 18 SVG, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-21-devops-city-desert-design.md`

## Global Constraints

- Highway: row lane 3 (rows 10–11), 400 tiles past each side of the ring.
- Landforms in front of the city: height ≤ 1.8 tiles. Landforms keep 3 tiles clear of the highway; scrub 0.6.
- Mountain ranges at least 24 tiles out behind the city; mesas and buttes from 8 tiles out.
- Fixed seeds: the desert is identical on every load.
- Whole map ≤ 8,000 elements. Theme tokens only, no literal colours in components. No new dependencies.

## Review Focus

- Highway tiles are not roads: the robot never routes onto the desert (`isRoad` false off the city).
- A landform overlapping the city or the highway would hide a building or cut the road: tested in Task 2.
- The ring's kerb still closes everywhere except the two exits: tested in Task 1.
- Reduced motion and zoom bands: nothing in the desert animates; scrub stays visible at far zoom.
- Phone at minimum zoom shows sand, not paper: checked by screenshot in Task 4.

---

### Task 1: Highway data and kerb openings

**Files:**
- Create: `city/src/lib/outskirts.ts`, `city/src/lib/outskirts.test.ts`
- Modify: `city/src/lib/roadShapes.ts`, `city/src/lib/roadShapes.test.ts`

**Interfaces:**
- Produces: `HIGHWAY_ROW: number`, `HIGHWAY_WIDTH: number`, `HIGHWAY_REACH = 400`, `HIGHWAY: readonly {from; to}[]` (columns), `EXITS: ReadonlySet<string>` (tile keys), `kerbPath(tiles, alsoPaved?: ReadonlySet<string>)`.

- [ ] Tests: the highway's rows are a two-lane city row band; its stretches end at col 0 and start at `CITY_SIZE.cols`, each 400 long; `EXITS` holds exactly the 4 tiles beside the ring at the highway's rows, none of them a road; `kerbPath` draws no edge to a tile in `alsoPaved`.
- [ ] Run `pnpm --dir city exec vitest run src/lib/outskirts.test.ts src/lib/roadShapes.test.ts`: FAIL.
- [ ] Implement; run again: PASS. Commit `feat(city): lay a highway through town and out to the desert`.

### Task 2: Landforms, scrub and poles

**Files:** Modify `city/src/lib/outskirts.ts`, `city/src/lib/outskirts.test.ts`

**Interfaces:**
- Produces: `randomFrom(seed): () => number`; `Landform {kind: "mesa"|"butte"|"peak"; base: TilePoint[]; centre; height; front}`; `LANDFORMS`, `SCRUB: {tile; kind: "shrub"|"rock"; size}[]`, `POLES: TilePoint[]`, `lift(tile, z): ScreenPoint`.

- [ ] Tests: `randomFrom` repeats for a seed; every landform's outline lies ≥ 6 tiles outside the city and ≥ 3 tiles off the highway; every `front` landform is ≤ 1.8 high; there are peaks, mesas and buttes; no scrub inside the city, on the highway or in a landform; poles are every 5 tiles beside the highway, never on the ring.
- [ ] Run: FAIL. Implement; run: PASS. Commit `feat(city): scatter mesas, ranges and scrub round the town`.

### Task 3: Draw the desert

**Files:**
- Create: `city/src/art/town/Outskirts.tsx`, `city/src/art/town/Outskirts.test.tsx`
- Modify: `city/src/components/CityMap.tsx`, `city/src/components/Ground.tsx`, `city/src/art/town/Roads.tsx`, `city/src/app/globals.css`

**Interfaces:**
- Consumes: Tasks 1–2. Produces: `DesertBehind`, `DesertInFront` (no props).

- [ ] Tests: `DesertBehind` renders the highway paving and the welcome sign text "DevOps City"; together the two passes draw one `.landform` per landform; the city map still renders under 8,000 elements (existing test).
- [ ] Run: FAIL. Implement (tokens from the spec, slab removed, `.city-map` background `--sand`, `TownRoads` kerb takes `EXITS`); run city unit tests, typecheck, lint, format: PASS. Commit `feat(city): draw the desert, its rocks and the welcome sign`.

### Task 4: Docs and review shots

**Files:** Modify `CLAUDE.md` (DevOps City section); add `docs/superpowers/assets/devops-city/desert-*.png`.

- [ ] Build, run `pnpm --dir city test:e2e`: PASS. Take far, fit and mid shots on desktop and a phone shot. Commit `docs(city): describe the desert round the town`.
