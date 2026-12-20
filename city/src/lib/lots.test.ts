import { describe, expect, it } from "vitest";
import { PARK_CELLS, plotOf } from "@/data/cityGrid";
import { placements } from "@/data/placements";
import { LOTS, findLots, treesIn } from "./lots";
import { isRoad } from "./roads";

describe("the town's lots", () => {
  it("never take a road or a building's plot", () => {
    for (const tile of LOTS.flat()) {
      expect(isRoad(tile)).toBe(false);
      const onPlot = placements.some(
        ({ tile: plot, footprint }) =>
          tile.col >= plot.col &&
          tile.col < plot.col + footprint.cols &&
          tile.row >= plot.row &&
          tile.row < plot.row + footprint.rows,
      );
      expect(onPlot).toBe(false);
    }
  });

  it("are exactly the park cells' plots, where back-to-back parks join", () => {
    const key = ({ col, row }: { col: number; row: number }) => `${col},${row}`;
    const parks = PARK_CELLS.map(plotOf).flatMap(({ col, row }) => [
      key({ col, row }),
      key({ col: col + 1, row }),
      key({ col, row: row + 1 }),
      key({ col: col + 1, row: row + 1 }),
    ]);
    expect(LOTS.flat().map(key).sort()).toEqual(parks.sort());
  });

  it("splits ground the roads cut apart", () => {
    const lots = findLots([
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 3, row: 0 },
    ]);
    expect(lots.map((lot) => lot.length).sort()).toEqual([1, 2]);
  });

  it("plants more trees in a bigger lot, each inside it", () => {
    const lot = Array.from({ length: 12 }, (_, col) => ({ col, row: 0 }));
    const trees = treesIn(lot);
    expect(trees).toHaveLength(6);
    expect(treesIn(lot.slice(0, 5))).toHaveLength(4);
    expect(treesIn(lot.slice(0, 4))).toHaveLength(2);
    expect(treesIn(lot.slice(0, 1))).toEqual([{ col: 0.5, row: 0.5 }]);
    for (const tree of trees) {
      expect(tree.col).toBeGreaterThan(0);
      expect(tree.col).toBeLessThan(12);
    }
  });

  it("never plants two trees on one tile", () => {
    const lot = Array.from({ length: 12 }, (_, col) => ({ col, row: 0 }));
    for (const size of [1, 2, 3, 4, 5, 6, 12]) {
      const trees = treesIn(lot.slice(0, size));
      const tiles = new Set(trees.map(({ col, row }) => `${col},${row}`));
      expect(tiles.size).toBe(trees.length);
    }
  });

  it("stands a 2x2 park's two trees side by side on screen", () => {
    const lot = [
      { col: 4, row: 6 },
      { col: 5, row: 6 },
      { col: 4, row: 7 },
      { col: 5, row: 7 },
    ];
    const [a, b] = treesIn(lot);
    expect(Math.abs(a.col - a.row - (b.col - b.row))).toBeGreaterThanOrEqual(
      1.5,
    );
  });

  it("skips a tile hidden behind a lamp", () => {
    const lot = [
      { col: 0, row: 0 },
      { col: 1, row: 0 },
    ];
    // Straight in front of tile (1, 0) on screen, on the road beside it.
    const lamp = { col: 2.14, row: 1.14 };
    expect(treesIn(lot, [lamp])).toEqual([{ col: 0.5, row: 0.5 }]);
  });

  it("plants nothing when every tile is hidden", () => {
    expect(treesIn([{ col: 1, row: 0 }], [{ col: 2.14, row: 1.14 }])).toEqual(
      [],
    );
  });
});
