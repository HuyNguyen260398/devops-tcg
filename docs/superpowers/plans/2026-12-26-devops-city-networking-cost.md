# Crossroads Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the four networking and cost concepts to both apps, on the last two street plots and two parks.

**Architecture:** Each task adds one concept end to end on its plot. Task 1 also brings the `crossroads` district. The grid does not change size and no building moves.

**Tech Stack:** Next.js 14, React 18, TypeScript, Vitest, Playwright, SVG, WebP, Three.js.

**Spec:** `docs/superpowers/specs/2026-12-26-devops-city-networking-cost-design.md`

Execution: natively in one session, to a branch and a PR. One commit per task.

## Global Constraints

Those of `2026-12-23-devops-city-compute-models.md`: definition <= 200 characters, component name <= 40, component <= 130, step <= 150, card <= 960; landmark <= 48; blurb <= 140; building art from theme tokens only, <= 120 elements; map <= 8,000 elements; no new dependencies; every commit passes on its own.

## Review Focus

- An existing building moving: `layout.test.ts` pins four.
- The post office hiding a building behind it on the front corner.
- A long title ("Regions, AZs and Edge Locations") overflowing a narrow card.
- The first load, the 3D download and the slow-phone speed: `size.test.ts` after a build, `perf.spec.ts` against `main`.

### Tasks 1 to 4: one topic each

**Files:** the per-topic files and steps of `2026-12-20-devops-city-reliability.md`.

| Task | Id | Art file | Contract the card test pins |
|---|---|---|---|
| 1 | `regions-azs-edge-locations` | `PostOffice.tsx` | zones fail separately; edge sites answer from nearby; #002, #050, #053 |
| 2 | `route-53-routing-failover` | `PhoneTower.tsx` | failover, latency, geolocation, weighted; all unhealthy counts as all healthy |
| 3 | `cost-optimization` | `Tailor.tsx` | tags give a cost an owner; right-size before committing; Spot notice |
| 4 | `pay-as-you-go-trade-offs` | `PetrolStation.tsx` | spare copies are on the bill; match #054, no better |

- [ ] For each: failing tests, card, sketch and scene, building, checks, look at it, commit `feat: add the <Title> concept and its <building>`.

### Task 5: Check the whole and open the PR

- [ ] Fit the budgets. Run the gate for both apps, then `perf.spec.ts` alone against `main`.
- [ ] Screenshot each building, flat and in 3D, and the cards at 320px and 480px.
- [ ] Open the PR.
