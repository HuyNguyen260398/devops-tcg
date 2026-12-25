# Station Street Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the seven deployment and release concepts to both apps, as a Victorian railway street along the city's bottom-right edge.

**Architecture:** Task 1 grows the grid by a column of parks. Tasks 2 to 8 each add one concept end to end on the street's next cell; Task 2 also brings the `railway` district and the `RELEASE` category.

**Tech Stack:** Next.js 14, React 18, TypeScript, Vitest, Playwright, SVG, WebP, Three.js.

**Spec:** `docs/superpowers/specs/2026-12-25-devops-city-deployment-release-design.md`

Execution: natively in one session, to a branch and a PR. One commit per task.

## Global Constraints

Those of `2026-12-23-devops-city-compute-models.md`: definition <= 200 characters, component name <= 40, component <= 130, step <= 150, card <= 960; landmark <= 48; blurb <= 140; building art from theme tokens only, <= 120 elements; map <= 8,000 elements; no new dependencies; every commit passes on its own.

## Review Focus

- An existing building moving: `layout.test.ts` pins four tiles.
- Highway cars meeting ring cars now that the ring is wider: `highway.test.ts` drives twenty minutes.
- The ninth chip falling off the row at 1024px, also in the fallback font.
- "Deployment" and "Zero-Downtime" overflowing a narrow card.
- The 3D download: `size.test.ts` after a build.

### Task 1: Grow the city by a column

- [ ] `cityGrid.ts`: `CELLS`, `COL_LANES`, the edge column's cells as parks. Update the tests that state the old size, move the saguaro stand and the coyote den clear, and update `CLAUDE.md`.
- [ ] Commit `feat(city): lay out a street along the bottom-right edge`.

### Tasks 2 to 8: one topic each

**Files:** the per-topic files and steps of `2026-12-20-devops-city-reliability.md`.

| Task | Id | Art file | Contract the card test pins |
|---|---|---|---|
| 2 | `zero-downtime-deployment` | `Station.tsx` | both versions at once; readiness (#024); expand and contract |
| 3 | `graceful-shutdown` | `TramShed.tsx` | drain, then SIGTERM, then SIGKILL; 300 and 30 seconds |
| 4 | `deployment-strategies` | `SignalBox.tsx` | rolling, blue/green, canary and linear, each with its cost |
| 5 | `feature-flags` | `SignalBridge.tsx` | deploy is not release; AppConfig; delete old flags |
| 6 | `rollback-strategy` | `Turntable.tsx` | last good version; alarms; data does not roll back |
| 7 | `ci-cd` | `EngineWorks.tsx` | delivery against deployment; one artifact; OIDC (#017) |
| 8 | `gitops` | `TimetableOffice.tsx` | Git is the truth; pulled; drift is put back; revert to undo |

- [ ] For each: failing tests, card, sketch and scene, building, checks, look at it, commit `feat: add the <Title> concept and its <building>`.

### Task 9: Check the whole and open the PR

- [ ] Fit the 3D budget. Run the gate for both apps, then `perf.spec.ts` alone against `main`.
- [ ] Screenshot the street and each building, flat and in 3D, and the cards at 320px and 480px.
- [ ] Open the PR.
