# World Street Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the four compute model concepts to both apps, each as a public building from a different culture.

**Architecture:** Each task adds one concept end to end on the next free cell of row 8. Task 1 also brings the `world` district and its street.

**Tech Stack:** Next.js 14, React 18, TypeScript, Vitest, Playwright, SVG, WebP.

**Spec:** `docs/superpowers/specs/2026-12-23-devops-city-compute-models-design.md`

Execution: natively in one session, to a branch and a PR. One commit per task.

## Global Constraints

Those of `2026-12-22-devops-city-application-design.md`: definition <= 200 characters, component name <= 40, component <= 130, step <= 150, card <= 960; landmark <= 48; blurb <= 140; building art from theme tokens only, <= 120 elements; map <= 8,000 elements; no new dependencies; no sacred buildings; every commit passes on its own.

## Review Focus

- An existing building moving: `layout.test.ts` pins four tiles, one of them behind this street.
- A front-row building hiding the one behind it, or its card opening off the map: look at each on a phone.
- "Infrastructure" and "Orchestration" overflowing a narrow card: the title test covers 320, 360 and 400px.
- Panning on a slow phone: `perf.spec.ts` against `main`, interleaved.

### Tasks 1 to 4: one topic each

**Files:** the per-topic files and steps of `2026-12-20-devops-city-reliability.md`. Task 1 adds `districts.ts`, `globals.css`, `tailwind.config.ts`, `DRAWN_DISTRICTS`, `["world", 1]`, `COMPUTE: ["village", "world"]` and an e2e `WORLD` list.

| Task | Id | Art file | Contract the card test pins |
|---|---|---|---|
| 1 | `serverless` | `Cinema.tsx` | nothing to manage; scale to zero; pay per use; 15 minutes; refers to #014 |
| 2 | `container-orchestration` | `School.tsx` | desired state; placement; ECS and EKS; Fargate; refers to #022 |
| 3 | `immutable-infrastructure` | `Museum.tsx` | replace, never patch; drift; roll back to the last image |
| 4 | `pets-vs-cattle` | `CattleMarket.tsx` | named and nursed or numbered and replaced; state moves out (#045) |

- [ ] For each: failing tests, card, sketch and scene, building, checks, look at it, commit `feat: add the <Title> concept and its <building>`.

### Task 5: Check the whole and open the PR

- [ ] Run the gate for both apps, then `perf.spec.ts` alone against `main`.
- [ ] Screenshot the street, each building and the cards at 320px and 480px.
- [ ] Open the PR.
