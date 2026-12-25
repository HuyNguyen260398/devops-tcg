# Beacon Street Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the six infrastructure and operations concepts to both apps, as an old Korean street along the city's top-left edge, with the flat map no slower than before.

**Architecture:** Task 1 makes the flat map cheaper to pan. Task 2 grows the grid by a column of parks. Tasks 3 to 8 each add one concept end to end on the street's next cell; Task 3 also brings the `joseon` district and the `OPS` category.

**Tech Stack:** Next.js 14, React 18, TypeScript, Vitest, Playwright, SVG, WebP, Three.js.

**Spec:** `docs/superpowers/specs/2026-12-25-devops-city-operations-design.md`

Execution: natively in one session, to a branch and a PR. One commit per task.

## Global Constraints

Those of `2026-12-23-devops-city-compute-models.md`: definition <= 200 characters, component name <= 40, component <= 130, step <= 150, card <= 960; landmark <= 48; blurb <= 140; building art from theme tokens only, <= 120 elements; map <= 8,000 elements; no new dependencies; every commit passes on its own.

## Review Focus

- A tap in the gap of a gate, zoomed far out, that no longer opens it: `CityMap.test.tsx`.
- The 3D model changing with the desert's merged paths: it must be the same bytes after Task 1.
- An existing building changing neighbours: `layout.test.ts` pins four cells.
- The tenth chip falling off the row at 1024px, also in the fallback font.
- "Infrastructure" and "Observability" overflowing a narrow card.
- The 3D download: `size.test.ts` after a build.

### Task 1: Make the flat map cheaper to pan

- [ ] `CityMap.tsx`, `lib/world.ts`, `globals.css`: no tap shapes far out; the map finds the plot. `Outskirts.tsx`: one path per patch of scrub and per side of a rock.
- [ ] Time a pan against `main`, interleaved. Commit `perf(city): draw the flat map in fewer pieces`.

### Task 2: Grow the city by a column

- [ ] `cityGrid.ts`: `CELLS`, `COL_LANES`, every column one further along, the new column as parks. Update the tests that name a tile, move the habitats clear, and update `CLAUDE.md`.
- [ ] Commit `feat(city): lay out a street along the top-left edge`.

### Tasks 3 to 8: one topic each

**Files:** the per-topic files and steps of `2026-12-20-devops-city-reliability.md`.

| Task | Id | Art file | Contract the card test pins |
|---|---|---|---|
| 3 | `infrastructure-as-code` | `FortressGate.tsx` | declarative against imperative; plan before apply; drift |
| 4 | `observability` | `StarTower.tsx` | metrics, logs and traces, joined by a trace ID |
| 5 | `slo-error-budget` | `WaterClock.tsx` | SLI measures, SLO targets, SLA promises; 43 minutes |
| 6 | `monitoring-vs-alerting` | `BeaconMound.tsx` | symptoms, not causes; every page needs an action |
| 7 | `incident-management` | `RoyalArchive.tsx` | roles; stop the harm first; blameless |
| 8 | `chaos-engineering` | `RocketYard.tsx` | steady state, hypothesis, small blast radius, stop condition |

- [ ] For each: failing tests, card, sketch and scene, building, checks, look at it, commit `feat: add the <Title> concept and its <building>`.

### Task 9: Check the whole and open the PR

- [ ] Fit the 3D budget. Run the gate for both apps, then `perf.spec.ts` alone against `main`.
- [ ] Screenshot the street and each building, flat and in 3D, and the cards at 320px and 480px.
- [ ] Open the PR.
