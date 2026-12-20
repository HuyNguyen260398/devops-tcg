# Aqueduct Street Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the seven scaling concepts to both apps, on a new street along the city's top-right edge.

**Architecture:** Task 1 adds a row of parks in front of the grid. Tasks 2 to 8 each add one concept end to end and build on the next `STREET_CELLS` plot. Task 2 also brings the `aqueduct` district, its fixed placement and the `SCALING` category.

**Tech Stack:** Next.js 14, React 18, TypeScript, Vitest, Playwright, SVG, cwebp.

**Spec:** `docs/superpowers/specs/2026-12-20-devops-city-scaling-design.md`

Execution: in this session, straight through to a PR, as Huy approved.

## Global Constraints

Those of `2026-12-20-devops-city-reliability.md`, unchanged.

## Review Focus

- An existing building moving when the street fills: Task 2 tests that the mix ignores the street.
- The seventh chip out of reach at 1024px in the sketch theme, whose font is wider or narrower: Task 2 measures both themes.
- "Backpressure" overflowing a narrow card: the title test covers every title at 320, 360 and 400px.
- A street building without a door: `roads.test.ts` covers every placement.
- Panning a larger map on a slow phone: `perf.spec.ts`, run alone.

### Task 1: Lay out the street

**Files:** `city/src/data/cityGrid.ts`, `layout.test.ts`, `roads.test.ts`, `city/src/lib/roads.test.ts`, `city/e2e/{perf,avatar}.spec.ts`, `CLAUDE.md`

- [ ] Expect a 36x28 world, `SPAWN` (18, 16) and row bands 2,2,1,1,2; run the unit tests; they fail.
- [ ] Set the grid from the spec, with all 11 new cells as parks.
- [ ] Check that every building's tile moved by exactly (0, +4).
- [ ] Run the gate, look at the city, commit `feat(city): lay out a street along the top-right edge`.

### Task 2: Scalability, with the district, its street and the category

**Interfaces:**
- Produces: `STREET_CELLS: readonly TilePoint[]` and `STREET_DISTRICT = "aqueduct"` in `cityGrid.ts`; `PARK_CELLS` includes whatever of row 0 is not in `STREET_CELLS`.

- [ ] Add the failing tests: the card, `["aqueduct", 1]`, `SCALING: ["aqueduct"]`, the street's buildings on `STREET_CELLS` in tour order, and the chip row in both themes.
- [ ] Follow the per-topic steps of the Reliability plan.

### Tasks 3 to 8: one topic each

| Task | Id | Art file | Contract the card test pins |
|---|---|---|---|
| 2 | `scalability` | `Aqueduct.tsx` | bottleneck; shared state; less than double |
| 3 | `vertical-vs-horizontal-scaling` | `Insulae.tsx` | bigger machine or more machines; a largest size |
| 4 | `elasticity` | `AwningTheatre.tsx` | out and back in; refers to #058; a maximum |
| 5 | `load-balancing` | `PipeTower.tsx` | healthy targets; #027 and #028; sticky sessions |
| 6 | `caching` | `Cistern.tsx` | hit, miss, TTL; a stampede |
| 7 | `loose-coupling` | `JarDepot.tsx` | queue, publish/subscribe, stream; idempotent consumers |
| 8 | `backpressure-throttling` | `SluiceGate.tsx` | refuse or slow down; 429; backoff and jitter |

Commit each as `feat: add the <Title> concept and its <building>`, then open the PR.
