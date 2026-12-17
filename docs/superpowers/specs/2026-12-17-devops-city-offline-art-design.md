# DevOps City: Offline Install and Card Artwork (Phase 5 essentials)

**Date:** 2026-12-17
**Status:** Approved route (owner, 2026-12-17: "Phase 5 essentials, then redirect")

## Why

The retire-TCG review found two things the TCG does that the city cannot:

1. It installs as an app and works offline.
2. It shows artwork for every concept.

The owner chose to close both gaps before `tcg.nghuy.link` is redirected to
the city. This spec covers only those two items. The redirect, its IAM grant
and the TCG teardown are later, separate PRs.

## Decisions

### Artwork lives with the data

The 98 artwork files and `ATTRIBUTION.md` move from `frontend/public/images/`
to `packages/concepts/images/`. They describe the concepts, so they belong
beside the concept data, and they survive the TCG's teardown without a second
move. Each app copies what it needs into its own `public/images/` (now
git-ignored) with `packages/concepts/scripts/copy-images.mjs` at the start of
`dev` and `build`:

- the TCG copies everything, so its pages and precache are unchanged;
- the city copies only the `*-sketch.svg` line drawings and the attribution
  notes.

The image paths in `conceptCards.ts` (`/images/…`) do not change.

### The panel shows the sketch, as a blueprint plate

The building panel opens with the concept's sketch drawing in a framed plate
under the heading. The sketches are ink on cream with pale blue and yellow
fills, which already matches the city's paper look; the photographs do not,
so the city leaves them out. The image carries the sketch's own `alt`. If it
fails to load, the plate hides and the definition reads as before.

### Offline install mirrors the TCG, on its own origin

The city reuses the TCG's proven pattern:

- `city/scripts/build-sw.mjs` runs after `next build` and writes `out/sw.js`
  from `city/scripts/sw-template.js`, with the export's file list and a
  content hash inlined. Caches are prefixed `devops-city-`.
- Every building's page is precached. Its URL is its folder
  (`/b/dns/index.html` is cached as `/b/dns/`), which is what CloudFront's
  directory-index function serves and what a navigation asks for.
- Navigations go to the network first with a 3-second timeout. Offline, the
  worker answers with that page's cached copy, or with the cached `/` when the
  page is unknown. Assets answer from the cache first.
- `app/manifest.ts` emits `/manifest.webmanifest` (standalone, the city's
  paper colour, a new isometric-block icon set rendered by
  `scripts/generate-icons.mjs`). `layout.tsx` adds the Apple web-app tags.
- A `ServiceWorkerRegistrar` registers `/sw.js` after `load`, in production
  builds only.
- `deploy-city.yml` holds `sw.js` back from the sync, re-uploads the manifest
  uncached, and publishes `sw.js` last and uncached, exactly as `deploy.yml`
  does. The smoke check adds `/sw.js` and `/manifest.webmanifest`.

The two apps never share a worker: they are on different origins.

## Out of scope

Category filter in the directory, night theme, ambient animation, the tour,
the TCG redirect and teardown.

## Testing

- Unit: the copy script (full and sketch-only), `build-sw` (URL mapping,
  exclusions, hash), the worker template (install, activate, navigation
  fallback per page, asset caching), the registrar, the manifest, the panel's
  plate (renders, hides on error).
- E2E: every panel's sketch loads; the manifest and icons are served; the
  worker registers and the map and `/b/dns/` reload offline.
- The TCG's whole suite runs unchanged against the copied artwork.
