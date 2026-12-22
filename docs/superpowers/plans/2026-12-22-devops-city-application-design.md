# Haveli Row Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add six application design concepts to both apps, on a new street along the city's bottom-left edge.

**Architecture:** Task 1 adds a row of parks after the grid and moves the wildlife clear of it. Tasks 2 to 7 each add one concept end to end and build on the street's next plot. Task 2 also turns the single street into a list of streets and brings the `haveli` district and the `DESIGN` category.

**Tech Stack:** Next.js 14, React 18, TypeScript, Vitest, Playwright, SVG, WebP.

**Spec:** `docs/superpowers/specs/2026-12-22-devops-city-application-design-design.md`

Execution: natively in one session, straight through to a PR, as Huy approved. One commit per task.

## Global Constraints

Those of `2026-12-20-devops-city-reliability.md`, except that work goes to a branch and a PR. In short: definition <= 200 characters, component name <= 40, component <= 130, step <= 150, card <= 960; landmark <= 48; blurb <= 140; building art from theme tokens only, <= 120 elements; map <= 8,000 elements; no new dependencies; no sacred buildings; every commit passes on its own.

## Review Focus

- An existing building moving when the grid grows or the street fills: `layout.test.ts` pins four tiles, two of them beside the new row.
- The eighth filter chip out of reach at 1024px: `card-explorer.spec.ts` measures the row in both themes.
- "Microservices" overflowing a narrow card: the title test covers every title at 320, 360 and 400px.
- A building in the front row hiding one behind it, or its card opening off the map: look at each building, and open `/b/idempotency/` on a phone.
- Wildlife or rocks inside the larger city: `wildlife.test.ts` and `outskirts.test.ts`.

### Task 1: Lay out the street

**Files:** `city/src/data/{cityGrid,layout.test,roads.test}.ts`, `city/src/lib/wildlife.ts`, `CLAUDE.md`

- [ ] Expect a 36x32 world, `SPAWN` still (18, 16) and row bands 2,2,1,1,2,2; run the unit tests; they fail.
- [ ] Set `CELLS` to 11x9 and `ROW_LANES` to `0,2,0,2,1,1,2,0,2,0`, with row 8 all parks. Move the prairie dog town and coyote den out by the four rows the city gained, or further until `clashes` is empty.
- [ ] Run the city gate, look at the city, commit `feat(city): lay out a street along the bottom-left edge`.

### Task 2: Idempotency, with the district, its street and the category

**Interfaces:**
- Produces: `STREETS: readonly { district: DistrictId; cells: readonly TilePoint[] }[]` in `cityGrid.ts`, replacing `STREET_DISTRICT` and `STREET_CELLS`. `MIXED_CELLS` excludes every street's cells.
- Produces: `city/src/art/haveli/parts.tsx` with the shared pieces.

- [ ] Add the failing tests: the card, `["haveli", 1]`, `DESIGN: ["haveli"]`, each street's buildings on its own cells in tour order, and an e2e `HAVELI` list.
- [ ] Follow the per-topic steps and file list of the Reliability plan; tighten the wide layout's chips until the row fits.

### Tasks 3 to 7: one topic each

| Task | Id | Art file | Contract the card test pins |
|---|---|---|---|
| 2 | `idempotency` | `BlockPrinter.tsx` | same result twice; idempotency key; at-least-once |
| 3 | `retries-backoff-jitter` | `KiteLoft.tsx` | doubling waits; random; only transient errors; needs #065 |
| 4 | `circuit-breaker` | `TollGate.tsx` | closed, open, half-open; fails fast |
| 5 | `microservices-vs-monolith` | `GreatHouse.tsx` | one deployable or many; network calls; own data |
| 6 | `event-driven-architecture` | `DrumTower.tsx` | a fact that happened; eventual consistency; refers to #063 |
| 7 | `twelve-factor-app` | `TwelveDoors.tsx` | config in the environment; stateless; disposability; dev/prod parity |

Commit each as `feat: add the <Title> concept and its <building>`.

### Task 8: Check the whole and open the PR

- [ ] Run the gate for both apps, then `perf.spec.ts` alone. Review the whole diff.
- [ ] Screenshot the street, each building, and the cards at 320px and 480px.
- [ ] Open the PR.
