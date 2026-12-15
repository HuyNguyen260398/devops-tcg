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
