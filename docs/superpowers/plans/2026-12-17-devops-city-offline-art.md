# DevOps City Offline Install and Artwork: Implementation Plan

**Spec:** `docs/superpowers/specs/2026-12-17-devops-city-offline-art-design.md`

## Global Constraints

Everything in the Phases 1–4 plans still holds: runtime dependencies stay
`next`, `react`, `react-dom` and `@devops/concepts`; colour from tokens only;
the SVG budgets and `perf.spec.ts` stay green; nothing is fetched from a third
party. Work goes on a branch and the owner merges the PR. One commit per task.

## Tasks

1. **Move the artwork.** `git mv` `frontend/public/images/*` to
   `packages/concepts/images/`; add `scripts/copy-images.mjs` with a test;
   wire `predev`-style copying into the TCG's `dev` and `build`; ignore
   `frontend/public/images/`. The TCG's unit and e2e suites pass unchanged.
2. **Sketch plate in the panel.** Copy sketches into the city on `dev` and
   `build`; add the plate to `BuildingPanel` with unit tests; add an e2e check
   that every building's sketch loads.
3. **Manifest and icons.** City icon SVGs, rendered PNGs, `manifest.ts`,
   Apple tags in `layout.tsx`, tests.
4. **Service worker.** `build-sw.mjs`, `sw-template.js`, registrar, build
   script, unit tests.
5. **Offline e2e.** `e2e/pwa.spec.ts`: manifest, icons, registration, offline
   reload of `/` and `/b/dns/`.
6. **Deploy.** `deploy-city.yml` publishes `sw.js` last and the manifest
   uncached; smoke checks both.
7. **Docs.** `CLAUDE.md`, `city/README.md`, `frontend/README.md`.
