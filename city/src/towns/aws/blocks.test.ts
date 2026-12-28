import { describe, expect, it } from "vitest";
import { blockShapes } from "./blocks";

const BLOCK = {
  tile: { col: 80, row: 4 },
  footprint: { cols: 2, rows: 2 },
  height: 2,
  colour: "#c06040",
};

describe("blocks as shapes for the scene", () => {
  const { position, normal, index, colour, part } = blockShapes([BLOCK, BLOCK]);

  it("have a top and the two sides the viewer sees", () => {
    expect(position).toHaveLength(2 * 3 * 4 * 3);
    expect(index).toHaveLength(2 * 3 * 6);
    expect(Math.max(...index)).toBeLessThan(position.length / 3);
    const heights = position.filter((_, i) => i % 3 === 1);
    expect(Math.min(...heights)).toBe(0);
    expect(Math.max(...heights)).toBeCloseTo(2 * 0.8165);
  });

  it("are wound to face the way they are lit", () => {
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [...index.slice(i, i + 3)].map((at) => [
        ...position.slice(at * 3, at * 3 + 3),
      ]);
      const e = b.map((n, k) => n - a[k]);
      const f = c.map((n, k) => n - a[k]);
      const across = [
        e[1] * f[2] - e[2] * f[1],
        e[2] * f[0] - e[0] * f[2],
        e[0] * f[1] - e[1] * f[0],
      ];
      const lit = normal.slice(index[i] * 3, index[i] * 3 + 3);
      expect(across.reduce((sum, n, k) => sum + n * lit[k], 0)).toBeGreaterThan(
        0,
      );
    }
  });

  it("are scenery in the block's colour", () => {
    expect(part.every((n) => n === 0)).toBe(true);
    // Stored as the root of its light, so the order of strength holds.
    expect(colour[0]).toBeGreaterThan(colour[1]);
    expect(colour[1]).toBeGreaterThan(colour[2]);
  });
});
