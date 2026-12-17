import { describe, expect, it } from "vitest";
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

  it("are the park cells, one 2x2 lot each", () => {
    expect(LOTS).toHaveLength(5);
    for (const lot of LOTS) expect(lot).toHaveLength(4);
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
    expect(trees).toHaveLength(3);
    expect(treesIn(lot.slice(0, 5))).toHaveLength(2);
    expect(treesIn(lot.slice(0, 1))).toEqual([{ col: 0.5, row: 0.5 }]);
    for (const tree of trees) {
      expect(tree.col).toBeGreaterThan(0);
      expect(tree.col).toBeLessThan(12);
    }
  });
});
