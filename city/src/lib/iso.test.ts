import { describe, expect, it } from "vitest";
import {
  TILE_H,
  TILE_W,
  depthKey,
  footprintCorners,
  pointsAttr,
  toScreen,
  toTile,
  worldBounds,
} from "./iso";

describe("isometric projection", () => {
  it("puts the origin tile at the origin", () => {
    expect(toScreen({ col: 0, row: 0 })).toEqual({ x: 0, y: 0 });
  });

  it("steps half a tile across and down per column", () => {
    expect(toScreen({ col: 1, row: 0 })).toEqual({
      x: TILE_W / 2,
      y: TILE_H / 2,
    });
    expect(toScreen({ col: 0, row: 1 })).toEqual({
      x: -TILE_W / 2,
      y: TILE_H / 2,
    });
  });

  it("round-trips every tile on a grid", () => {
    for (let col = -3; col <= 12; col += 1) {
      for (let row = -3; row <= 12; row += 1) {
        const back = toTile(toScreen({ col, row }));
        expect(back.col).toBeCloseTo(col, 9);
        expect(back.row).toBeCloseTo(row, 9);
      }
    }
  });
});

describe("depth order", () => {
  it("paints a nearer building later", () => {
    expect(depthKey({ col: 5, row: 5 })).toBeGreaterThan(
      depthKey({ col: 4, row: 4 }),
    );
  });

  it("sorts a large footprint by its front corner", () => {
    const big = depthKey({ col: 2, row: 2 }, { cols: 3, rows: 3 });
    const smallBehind = depthKey({ col: 3, row: 3 });
    const smallInFront = depthKey({ col: 5, row: 5 });

    expect(big).toBeGreaterThan(smallBehind);
    expect(big).toBeLessThan(smallInFront);
  });

  it("breaks a tie on one diagonal by column", () => {
    expect(depthKey({ col: 3, row: 1 })).toBeGreaterThan(
      depthKey({ col: 1, row: 3 }),
    );
  });
});

describe("footprints and bounds", () => {
  it("traces a footprint's diamond clockwise from the top", () => {
    const [top, right, bottom, left] = footprintCorners(
      { col: 0, row: 0 },
      { cols: 2, rows: 1 },
    );

    expect(top).toEqual({ x: 0, y: 0 });
    expect(right).toEqual(toScreen({ col: 2, row: 0 }));
    expect(bottom).toEqual(toScreen({ col: 2, row: 1 }));
    expect(left).toEqual(toScreen({ col: 0, row: 1 }));
  });

  it("bounds a set of points", () => {
    expect(
      worldBounds([
        { x: -5, y: 2 },
        { x: 7, y: -1 },
        { x: 0, y: 9 },
      ]),
    ).toEqual({ minX: -5, minY: -1, maxX: 7, maxY: 9 });
  });

  it("bounds nothing at the origin", () => {
    expect(worldBounds([])).toEqual({ minX: 0, minY: 0, maxX: 0, maxY: 0 });
  });

  it("writes an SVG points attribute", () => {
    expect(
      pointsAttr([
        { x: 1, y: 2 },
        { x: -3, y: 4.5 },
      ]),
    ).toBe("1,2 -3,4.5");
  });
});
