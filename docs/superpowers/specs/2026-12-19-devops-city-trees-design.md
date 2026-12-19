# DevOps City: mixed trees and Square planters

Date: 2026-12-19. Huy's request: "change the trees design in the city, please provide some mock designs for me to review first". Huy reviewed five mockups (A today's discs, B lollipop, C pine, D bushy oak, E mixed) rendered in the real map and chose **E**.

## Approaches

- **One shape everywhere** (B lollipop or C pine): cheapest to draw, but every park looks stamped out.
- **D bushy oak everywhere**: most natural, but about five shapes per tree.
- **E mixed (chosen)**: parks get a deterministic mix of pine, bushy oak and lollipop, and the Square's trees stand in timber planters. Variety without making every tree expensive.

## Tree shapes

`art/town/Props.tsx` replaces today's two-disc `Tree` with three shapes, all built from the art kit and theme tokens:

- **Pine:** a slim trunk under three stacked cones (`taper` to a point). New token `--pine`.
- **Bushy oak:** a trunk under five overlapping low domes (`dome`), back puffs first. New token `--oak`.
- **Lollipop:** a trunk under a round crown, with a small lighter highlight circle up and to the left. New token `--leaf-light`. A round crown isn't in the kit, so a small `ball` helper goes into `kit.ts`, next to `ring`.

Every shape keeps the `detail` class, so the far-zoom rule that hides detail hides trees the same way it does today.

## Which tree goes where

- **Park trees** become a new prop kind, `"tree"`, which carries a `species` field (`pine | oak | lollipop`). `lib/props.ts` gives the trees of each park the species in turn (`(park index + tree index) % 3`), so a tree keeps its species on every load and in every test, and every park with two or more trees gets at least two species. Adding a park reshuffles the species of the parks after it, which is fine.
- **Square trees** (`"square-tree"`) are always lollipops in a low timber planter box with a lawn top. They stay at the four places they stand today.

## Park density

`treesIn` in `lib/lots.ts` plants more trees: 2 in a lot under 5 tiles, 4 from 5 tiles, and 6 from 12 tiles, never more than the lot has tiles. Each tree still sits in the middle of its own tile.

**Lamps.** A park tree skips any tile that a street lamp (`LAMPS` in `lib/streets.ts`) stands in front of on screen: the tile's middle is within 0.6 tiles of the lamp across the screen (`|Δ(col−row)| < 0.6`) and 0 to 2 tiles behind it (`0 < Δ(col+row) < 2`). Lamps stand on the road, so a tree is never close to one on the ground; the problem today is a lamp drawn over a tree. If a lot runs out of usable tiles, it gets fewer trees.

## Contracts

- `lots.test.ts`: the new counts, every tree inside its lot, no two trees on one tile, and no tree hidden behind a lamp.
- `props.test.ts` (or the existing props tests): species are deterministic, and every park with two or more trees mixes at least two species.
- `CityMap.test.tsx`: the 8,000-element budget for the whole map still holds with the denser parks.
- The e2e perf spec (30fps panning on a throttled phone) still passes.

## Out of scope

The mockups' `?tree=` switch and its spike code are not carried over. A blossom-coloured tree was considered and left out.
