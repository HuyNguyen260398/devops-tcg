# DevOps City Mixed Trees Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the city's two-disc tree with a deterministic mix of pine, bushy oak and lollipop trees in denser parks, and put the Town Square's trees in timber planters.

**Architecture:** Tree drawings move to `art/town/Trees.tsx`, built from the art kit plus one new kit helper (`ball`). `lib/lots.ts` decides where park trees stand (more of them, never hidden behind a lamp), and `lib/props.ts` gives each one a species by its place in its lot, so the mix is fixed and every park mixes.

**Tech Stack:** React SVG, TypeScript, Vitest, Playwright. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-19-devops-city-trees-design.md`

## Global Constraints

- Colours are theme tokens only: new tokens `--pine`, `--oak`, `--leaf-light` in `city/src/app/globals.css`; no literal colours in art.
- Every tree shape keeps the `detail` class (hidden at far zoom).
- The whole map stays within 8,000 elements (`CityMap.test.tsx`).
- Park counts: 2 trees in a lot under 5 tiles, 4 from 5 tiles, 6 from 12 tiles, never more than the lot has usable tiles; one tree per tile, at the tile's middle.
- Square trees stay at their four places, always lollipops, in a low timber planter with a lawn top.
- No `?tree=` switch and no blossom tree.

## Review Focus

- A park tree standing just behind a lamp on screen (the case in today's map): `treesIn` must skip any tile whose middle is within 0.6 tiles of a lamp across the screen (`|Δ(col−row)| < 0.6`) and 0–2 tiles behind it (`0 < Δ(col+row) < 2`). Pinned in Task 2.
- A lot where every tile is hidden: it gets no trees rather than throwing. Pinned in Task 2.
- A one-tile lot: still one tree (count capped by usable tiles). Pinned in Task 2.
- Species stable across reloads: species is a pure function of lot index and tree index. Pinned in Task 3.
- Element budget with denser parks. Pinned in Task 4 by the existing `CityMap.test.tsx` cap.

---

### Task 1: Tree art

**Files:**
- Modify: `city/src/art/kit.ts`, `city/src/art/kit.test.ts`
- Create: `city/src/art/town/Trees.tsx`, `city/src/art/town/Trees.test.tsx`
- Modify: `city/src/app/globals.css` (tokens)

**Interfaces:**
- Produces: `ball(frame: Frame, at: Point3 & { r: number }): string` in `kit.ts`, a screen circle of radius `r * TILE_W / √2` centred on `project(frame, at)`, which throws `OutOfPlotError` like `ring` when its footprint leaves the plot.
- Produces: `type TreeSpecies = "pine" | "oak" | "lollipop"` and `export function Tree({ u, v, r, species }: { u: number; v: number; r: number; species: TreeSpecies })`, `export function PlantedTree({ u, v, r })` in `Trees.tsx`. Shapes as in the approved mockup E (pine: three `taper` cones; oak: five `dome` puffs, back first; lollipop: `ball` crown plus a `ball` highlight in `leaf-light`).

- [ ] **Step 1:** Tests: `kit.test.ts` "draws a ball as a closed circle and refuses one off the plot"; `Trees.test.tsx` "draws each species within the detail layer, with only theme tokens", asserting each species renders a `g.detail`, between 2 and 8 shapes, and every `style` `--fill` is a `var(--…)`; "plants the square tree in a planter" asserting a timber box is drawn.
- [ ] **Step 2:** Run `pnpm --dir city exec vitest run src/art` and see them fail.
- [ ] **Step 3:** Implement `ball`, `Trees.tsx` and the tokens.
- [ ] **Step 4:** Run the same command, all pass.
- [ ] **Step 5:** Commit `feat(city): pine, oak and lollipop tree art`.

### Task 2: Denser parks, clear of lamps

**Files:** Modify `city/src/lib/lots.ts`, `city/src/lib/lots.test.ts`

**Interfaces:**
- Produces: `treesIn(lot: readonly TilePoint[], lamps: readonly TilePoint[] = []): TilePoint[]`; picks evenly from the lot's tiles not hidden by a lamp (rule in Review Focus), count per Global Constraints.

- [ ] **Step 1:** Update the counts test (12 tiles → 6, 5 → 4, 4 → 2, 1 → `[{ col: 0.5, row: 0.5 }]`), add "never plants two trees on one tile", "skips a tile hidden behind a lamp" (a 2×1 lot with a lamp at col 2.14, row 1.14, straight in front of tile col 1 on screen, plants only at col 0) and "plants nothing when every tile is hidden".
- [ ] **Step 2:** Run `pnpm --dir city exec vitest run src/lib/lots.test.ts`, see them fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it, all pass.
- [ ] **Step 5:** Commit `feat(city): plant parks more densely, clear of lamps`.

### Task 3: Species on park trees

**Files:** Modify `city/src/lib/props.ts`, `city/src/art/town/Props.tsx`; Create `city/src/lib/props.test.ts`

**Interfaces:**
- Consumes: `TreeSpecies`, `Tree`, `PlantedTree` (Task 1); `treesIn(lot, lamps)` (Task 2).
- Produces: `Prop.species?: TreeSpecies`, set on every `"tree"` prop as `SPECIES[(lotIndex + treeIndex) % 3]` with `SPECIES = ["pine", "oak", "lollipop"]`; `PropArt` draws `"tree"` with `Tree` and `"square-tree"` with `PlantedTree`.

- [ ] **Step 1:** `props.test.ts`: "gives every park tree a species", "mixes at least two species in every park with two or more trees", "keeps every park tree clear of the lamps" (the Task 2 rule against `LAMPS`), "keeps the four square trees".
- [ ] **Step 2:** Run `pnpm --dir city exec vitest run src/lib/props.test.ts`, see them fail.
- [ ] **Step 3:** Implement; remove the old two-disc tree from `Props.tsx`.
- [ ] **Step 4:** Run it, all pass.
- [ ] **Step 5:** Commit `feat(city): mixed park trees and Square planters`.

### Task 4: Verify, document, review shots

**Files:** Modify `CLAUDE.md` (the props line under "One road network")

- [ ] **Step 1:** Run `pnpm --dir city format:check && pnpm --dir city lint && pnpm --dir city typecheck && pnpm --dir city test`; all pass, including the 8,000-element cap.
- [ ] **Step 2:** `pnpm --dir city build && pnpm --dir city test:e2e`; all pass.
- [ ] **Step 3:** Take near and mid review shots of the Square and a park; save to `/mnt/project-files/devops-city/tree-mockups/final-*.png`.
- [ ] **Step 4:** Add one line to CLAUDE.md: park trees are a fixed pine/oak/lollipop mix kept clear of lamps, square trees stand in planters.
- [ ] **Step 5:** Commit `docs: note the city's tree mix`.
