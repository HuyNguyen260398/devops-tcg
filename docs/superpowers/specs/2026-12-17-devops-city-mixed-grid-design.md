# DevOps City: one mixed city grid

**Status:** approved by the owner on 2026-12-17 ("One mixed city grid").

## Why

The roads made DevOps City walkable, but it still reads as six separate
quarters: each culture's buildings stand together on their own tinted ground,
behind a wall, a moat, a canal or a bay. The owner wants one town where the
styles mix on every street.

## What changes

- **One street grid.** All 49 buildings stand on one grid of 3×3 cells, each
  a 2×2 plot with a one-tile lane on its back and left sides, inside a
  two-tile ring avenue. The grid is 9 cells across and 7 deep, so the
  world shrinks from 46×30 tiles to 32×26.
- **The Town Square** takes the middle 3×3 cells, lanes included, and the
  robot still starts in it. Five more cells are parks with trees. That
  leaves exactly 49 cells for 49 buildings.
- **Styles are shuffled, not random.** `data/cityGrid.ts` fills the cells
  row by row. Each cell takes the district with the most buildings left
  that differs from its left, upper, upper-left and upper-right neighbours,
  so no two buildings of one style stand side by side or one behind the
  other. Within a district the tour order is kept. The result is
  deterministic, so deep links and screenshots are stable.
- **District ground goes.** The tints, the Medina wall and fountain square,
  the castle moat, the quay canal and its bridges, the harbour bay, the
  village market and terraces, and the relay garden are removed with their
  tests. Every lane is paved as the same town street. Walls no longer block
  any route.
- **Districts stay as topics.** A building keeps its district for its panel
  chip, its Previous/Next tour and the directory's groups. Only its position
  stops depending on it.

## Contracts

- `layout.test.ts`:
  - every concept is placed once, on a plot inside the grid;
  - no plots overlap;
  - no two orthogonally or diagonally adjacent cells share a district;
  - the per-district counts are kept.
- `roads.test.ts`: every door is reachable from `SPAWN`, no plot is paved,
  and every lane meets the ring.
- The SVG budget, painter's order, robot and props tests are unchanged.
