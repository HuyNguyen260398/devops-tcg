import { describe, expect, it } from "vitest";
import { CITY_SIZE } from "@/data/cityGrid";
import { ROW_BANDS } from "@/data/roads";
import type { TilePoint } from "./iso";
import {
  EXITS,
  LANDFORMS,
  POLES,
  SCRUB,
  lift,
  randomFrom,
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

describe("the desert", () => {
  const W = CITY_SIZE.cols;
  const H = CITY_SIZE.rows;
  const outside = ({ col, row }: TilePoint) =>
    Math.max(0, -col, col - W, -row, row - H);
  const highwayGap = ({ col, row }: TilePoint) =>
    col > 0 && col < W
      ? Infinity
      : Math.max(HIGHWAY_ROW - row, row - (HIGHWAY_ROW + HIGHWAY_WIDTH), 0);
  const inside = (p: TilePoint, base: readonly TilePoint[]) => {
    let hit = false;
    for (let i = 0, j = base.length - 1; i < base.length; j = i++) {
      const a = base[i];
      const b = base[j];
      if (
        a.row > p.row !== b.row > p.row &&
        p.col < ((b.col - a.col) * (p.row - a.row)) / (b.row - a.row) + a.col
      ) {
        hit = !hit;
      }
    }
    return hit;
  };

  it("draws the same from a seed every time", () => {
    const a = randomFrom(7);
    const b = randomFrom(7);
    const first = Array.from({ length: 5 }, a);
    expect(Array.from({ length: 5 }, b)).toEqual(first);
    for (const n of first) {
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });

  it("has mountain ranges, mesas and buttes", () => {
    const kinds = new Set(LANDFORMS.map(({ kind }) => kind));
    expect([...kinds].sort()).toEqual(["butte", "mesa", "peak"]);
  });

  it("keeps every landform clear of the city and the highway", () => {
    for (const form of LANDFORMS) {
      for (const point of form.base) {
        expect(outside(point)).toBeGreaterThanOrEqual(6);
        expect(highwayGap(point)).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("puts the ranges far out behind the city", () => {
    for (const form of LANDFORMS.filter(({ kind }) => kind === "peak")) {
      expect(outside(form.centre)).toBeGreaterThanOrEqual(28);
      expect(form.front).toBe(false);
    }
  });

  it("stands nothing tall in front of the city", () => {
    const front = LANDFORMS.filter(({ front }) => front);
    expect(front.length).toBeGreaterThan(0);
    for (const form of front) expect(form.height).toBeLessThanOrEqual(1.8);
  });

  it("strews scrub on open sand only", () => {
    expect(SCRUB.length).toBeGreaterThan(100);
    for (const { tile } of SCRUB) {
      expect(outside(tile)).toBeGreaterThan(0);
      expect(highwayGap(tile)).toBeGreaterThanOrEqual(0.6);
      for (const form of LANDFORMS) expect(inside(tile, form.base)).toBe(false);
    }
  });

  it("stands a telegraph pole every five tiles beside the highway", () => {
    expect(POLES.length).toBeGreaterThan(10);
    for (const pole of POLES) {
      expect(pole.row).toBeLessThan(HIGHWAY_ROW);
      expect(pole.row).toBeGreaterThan(HIGHWAY_ROW - 1);
      expect(outside(pole)).toBeGreaterThan(1);
      expect(Math.abs((pole.col - 0.5) % 5)).toBe(0);
    }
  });

  it("lifts a point straight up the screen", () => {
    const ground = lift({ col: 3, row: 1 }, 0);
    expect(lift({ col: 3, row: 1 }, 2)).toEqual({
      x: ground.x,
      y: ground.y - 64,
    });
  });
});
