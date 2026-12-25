# Watch Corners Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the seven security concepts to both apps, on the spare plots at two of the city's corners.

**Architecture:** Each task adds one concept end to end on the next corner plot. Task 1 also brings the `watch` district. The grid does not change size.

**Tech Stack:** Next.js 14, React 18, TypeScript, Vitest, Playwright, SVG, WebP, Three.js.

**Spec:** `docs/superpowers/specs/2026-12-25-devops-city-security-design.md`

Execution: natively in one session, to a branch and a PR. One commit per task.

## Global Constraints

Those of `2026-12-23-devops-city-compute-models.md`: definition <= 200 characters, component name <= 40, component <= 130, step <= 150, card <= 960; landmark <= 48; blurb <= 140; building art from theme tokens only, <= 120 elements; map <= 8,000 elements; no new dependencies; every commit passes on its own.

## Review Focus

- A street that turns a corner: `layout.test.ts` expects each street on one edge.
- An existing building moving: `layout.test.ts` pins four.
- "Responsibility" overflowing a narrow card.
- The first load and the 3D download: `size.test.ts` after a build.

### Tasks 1 to 7: one topic each

**Files:** the per-topic files and steps of `2026-12-20-devops-city-reliability.md`.

| Task | Id | Art file | Contract the card test pins |
|---|---|---|---|
| 1 | `shared-responsibility-model` | `Apartments.tsx` | security of the cloud against in the cloud; the line moves with the service |
| 2 | `least-privilege` | `PoliceStation.tsx` | only what the job needs; start from none; explicit deny |
| 3 | `defense-in-depth` | `ConcentricCastle.tsx` | several layers; one failing is not a breach |
| 4 | `encryption-at-rest-in-transit` | `DraftBank.tsx` | KMS data keys; TLS (#008) on the wire |
| 5 | `secrets-management` | `Locksmith.tsx` | never in code; rotation; read at run time |
| 6 | `zero-trust` | `Airport.tsx` | every request verified; the network proves nothing |
| 7 | `multi-account-strategy` | `Wharf.tsx` | SCPs limit and never grant; blast radius (#057) |

- [ ] For each: failing tests, card, sketch and scene, building, checks, look at it, commit `feat: add the <Title> concept and its <building>`.

### Task 8: Check the whole and open the PR

- [ ] Fit the budgets. Run the gate for both apps, then `perf.spec.ts` alone against `main`.
- [ ] Screenshot the corners and each building, flat and in 3D, and the cards at 320px and 480px.
- [ ] Open the PR.
