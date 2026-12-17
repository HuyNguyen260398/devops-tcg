# DevOps City

An explorable isometric city where every DevOps concept is a building. It
reads the same 49 concepts as the TCG from `@devops/concepts`.

See `docs/superpowers/specs/2026-12-15-devops-city-design.md` for the design
and `docs/superpowers/plans/2026-12-15-devops-city.md` for the build plan.

```bash
pnpm --dir city dev        # http://localhost:3001
pnpm --dir city test
pnpm --dir city build      # static export -> city/out
pnpm --dir city test:e2e   # serves city/out on :4174
```

`dev` and `build` first copy the concept sketches from
`packages/concepts/images/` into the git-ignored `public/images/`. `build`
ends by writing the offline service worker, `out/sw.js`, which is registered
only in production builds. Re-render the app icons after editing an icon SVG
with `node scripts/generate-icons.mjs` (from `city/`).
