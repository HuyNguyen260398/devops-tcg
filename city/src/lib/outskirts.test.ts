import { describe, expect, it } from "vitest";
import { CITY_SIZE } from "@/data/cityGrid";
import { ROW_BANDS } from "@/data/roads";
import {
  EXITS,
  HIGHWAY,
  HIGHWAY_REACH,
  HIGHWAY_ROW,
  HIGHWAY_WIDTH,
} from "./outskirts";
import { isRoad } from "./roads";

describe("the highway", () => {
  it("carries on a two-lane street of the city", () => {
    expect(HIGHWAY_WIDTH).toBe(2);
    expect(ROW_BANDS).toContainEqual({ from: HIGHWAY_ROW, width: 2 });
  });

  it("runs from the ring avenue out of both sides of town", () => {
    expect(HIGHWAY_REACH).toBe(400);
    expect(HIGHWAY).toEqual([
      { from: -400, to: 0 },
      { from: CITY_SIZE.cols, to: CITY_SIZE.cols + 400 },
    ]);
  });

  it("meets the ring avenue at two exits beside it, off the city's roads", () => {
    const tiles = [...EXITS].map((key) => {
      const [col, row] = key.split(",").map(Number);
      return { col, row };
    });
    expect(tiles).toHaveLength(4);
    for (const tile of tiles) {
      expect([-1, CITY_SIZE.cols]).toContain(tile.col);
      expect(tile.row).toBeGreaterThanOrEqual(HIGHWAY_ROW);
      expect(tile.row).toBeLessThan(HIGHWAY_ROW + HIGHWAY_WIDTH);
      expect(isRoad(tile)).toBe(false);
      // The ring avenue is right beside it.
      expect(
        isRoad({ col: tile.col === -1 ? 0 : tile.col - 1, row: tile.row }),
      ).toBe(true);
    }
  });
});
