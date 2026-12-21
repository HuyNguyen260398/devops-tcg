# DevOps City Highway Traffic and Desert Wildlife Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cars that drive the desert highway in and out of town, giving way to town traffic, and four wildlife habitats on the sand.

**Architecture:** A deterministic fixed-step simulation in `city/src/lib/highway.ts` drives highway cars beside the town's closed-form loops; `useTraffic` runs both in one frame loop. Habitats are pure data in `city/src/lib/wildlife.ts`, drawn by `city/src/art/town/Wildlife.tsx` inside the desert's two passes, sorted with the landforms by depth.

**Tech Stack:** Next.js 14, React 18 SVG, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-21-devops-city-highway-life-design.md`

## Global Constraints

- Four highway cars a direction; desert speed 7 tiles/s; town `CAR_SPEED` within 4 tiles of the ring, ramping over 14 tiles.
- Cars keep right: in-lane row `HIGHWAY_ROW + 1.5` heading `se`, out-lane row `HIGHWAY_ROW + 0.5` heading `nw`.
- Town cars never wait; no two cars ever closer than a Manhattan gap of 0.95 tiles.
- Habitats keep 3 tiles from the city, 2 from the highway, 2 from every landform.
- Only the hawks move, and only when traffic moves (not under reduced motion).
- Whole map ≤ 8,000 elements; `perf.spec.ts` ≥ 30fps on a 4× throttled phone. Theme tokens only. No new dependencies.

## Review Focus

- A highway car queued behind another must never stop inside a give-way stretch (town cars would drive into it): the 20-minute no-meet test in Task 1 covers it.
- A tab left in the background returns with a huge frame gap: `advanceHighway` must catch up in fixed steps without skipping the give-way checks (Task 1 test: advancing in one call equals advancing step by step).
- Reduced motion: highway cars and hawks hold still (Task 2 and Task 4 tests).
- A habitat drawn over a rock that stands in front of it: depth sort tested in Task 4.
- Performance: the hawks' SMIL animation and eight more cars must not drop the phone pan test under 30fps (Task 5).

---

### Task 1: Highway traffic simulation

**Files:** Create `city/src/lib/highway.ts`, `city/src/lib/highway.test.ts`

**Interfaces:**
- Consumes: `CARS`, `CAR_SPEED`, `carAt`, `loopLength`, `CarStance` from `lib/traffic.ts`; `HIGHWAY_ROW`, `HIGHWAY_REACH` from `lib/outskirts.ts`.
- Produces: `DESERT_SPEED = 7`, `SLOW_DOWN = 14`, `STEP = 1/30`, `GAP = 0.95`, `LANES: Lane[]`, `TRIP`, `colAt(lane, s)`, `speedAt(col)`, `zonesOf(lane): Zone[]`, `ZONES`, `HIGHWAY_CARS: {id; lane; tone}[]`, `startHighway(): Highway`, `stepHighway(state)`, `advanceHighway(state, seconds)`, `highwayStance(state, i): CarStance`.

- [ ] Tests: lanes keep right (in heads `se` on the larger row); `speedAt` is `CAR_SPEED` at cols −4..40 and `DESERT_SPEED` from 18 tiles out; zones cover the ring crossings and the Town Square stretch on both lanes; over 20 minutes no highway car comes within 0.95 of any car, every car finishes at least two trips, and no car waits more than 5 s at a time; a car never stands still inside a zone; `advanceHighway` to 60 s in one call equals 1,800 single steps.
- [ ] Run `pnpm --dir city exec vitest run src/lib/highway.test.ts`: FAIL. Implement; PASS.
- [ ] Commit `feat(city): run cars along the highway, giving way to town traffic`.

### Task 2: Drive the highway cars on the map

**Files:** Modify `city/src/components/useTraffic.ts`, `city/src/components/CityMap.tsx`, `city/src/app/globals.css`, `city/src/components/CityMap.test.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces: `VEHICLES: {id; tone}[]` (town cars, then highway cars) from `useTraffic.ts`; `--car-3` token.

- [ ] Tests: the map draws one `.city-car` per vehicle, with `data-car` `highway-in-0`…; with `traffic` off their transforms do not change across frames.
- [ ] Run, FAIL; implement; PASS. Commit `feat(city): drive highway cars into and out of town`.

### Task 3: Habitat data

**Files:** Create `city/src/lib/wildlife.ts`, `city/src/lib/wildlife.test.ts`

**Interfaces:**
- Produces: `HabitatKind = "oasis" | "prairie" | "saguaro" | "den"`, `Habitat {kind; name; centre: TilePoint; radius}`, `HABITATS`, `inFront(h)`, `clashes(h): string[]`, `onHabitat(tile)`, `SCRUB_CLEAR`.

- [ ] Tests: one habitat of each kind; `clashes` is empty for every habitat; `clashes` reports a habitat moved onto the highway, into the city and onto a landform; no `SCRUB_CLEAR` item is `onHabitat`; at least one habitat behind and one in front.
- [ ] Run, FAIL; implement; PASS. Commit `feat(city): set out wildlife habitats in the desert`.

### Task 4: Draw the habitats

**Files:** Create `city/src/art/town/Wildlife.tsx`; modify `city/src/art/town/Outskirts.tsx`, `city/src/art/town/Outskirts.test.tsx`, `city/src/components/CityMap.tsx`, `city/src/app/globals.css`

**Interfaces:**
- Consumes: Task 3.
- Produces: `HabitatArt({h, moving})`; `DesertBehind({moving?})`, `DesertInFront({moving?})`.

- [ ] Tests: each habitat renders once with `data-habitat`, in the pass `inFront` says; a habitat is drawn after every landform with a smaller depth and before every one with a larger; the scrub count matches `SCRUB_CLEAR`; with `moving` there are two `animateMotion` elements, without none.
- [ ] Run, FAIL; implement (screen-space scenes at twice path scale, tokens `--oasis-water`, `--oasis-grass`, `--prairie-ground`, `--critter`, `--critter-light`, `--coyote`, `--cactus`, `--palm`); PASS. Commit `feat(city): draw the watering hole, prairie dogs, saguaros and coyote den`.

### Task 5: Verify and document

**Files:** Modify `CLAUDE.md`

- [ ] Run city format, lint, typecheck, unit tests and the full e2e suite including `perf.spec.ts`; all pass.
- [ ] Screenshot far, entry and each habitat on desktop and phone.
- [ ] Describe the highway traffic and habitats in the DevOps City section of `CLAUDE.md`. Commit `docs(city): describe highway traffic and desert wildlife`.
