import { describe, expect, it } from "vitest";
import {
  applyMatrix,
  outlinesOf,
  parseTransform,
  pathOf,
  placementOf,
} from "./outline";

const svg = (markup: string) => {
  const host = document.createElement("div");
  host.innerHTML = `<svg>${markup}</svg>`;
  return host.querySelector("svg")!;
};

describe("reading SVG outlines", () => {
  it("follows relative and absolute steps", () => {
    expect(outlinesOf("M1 2h3v4L0 0Zm5 5l1 0")).toEqual([
      {
        points: [
          { x: 1, y: 2 },
          { x: 4, y: 2 },
          { x: 4, y: 6 },
          { x: 0, y: 0 },
        ],
        closed: true,
      },
      {
        points: [
          { x: 6, y: 7 },
          { x: 7, y: 7 },
        ],
        closed: false,
      },
    ]);
  });

  it("reads numbers run together and numbers with an exponent", () => {
    expect(outlinesOf("M-5-6L1e-3 2")[0].points).toEqual([
      { x: -5, y: -6 },
      { x: 0.001, y: 2 },
    ]);
  });

  it("ends curves and arcs exactly on their last point", () => {
    const [curve] = outlinesOf("M0 0Q5 10 10 0C10 5 20 5 20 0");
    expect(curve.points.at(-1)).toEqual({ x: 20, y: 0 });
    // As few pieces as stay within an eighth of a map pixel of the drawing.
    const top = Math.max(...curve.points.map(({ y }) => y));
    expect(5 - top).toBeLessThan(0.125);
    expect(outlinesOf("M0 0Q0.5 1 1 0")[0].points.length).toBeLessThan(5);

    const [circle] = outlinesOf(
      pathOf(svg('<ellipse cx="3" cy="4" rx="2" ry="1"/>').firstElementChild!),
    );
    circle.points.forEach(({ x, y }) =>
      expect(((x - 3) / 2) ** 2 + (y - 4) ** 2).toBeCloseTo(1, 6),
    );
  });

  it("refuses a command it does not know", () => {
    expect(() => outlinesOf("M0 0S1 1 2 2")).toThrow(/cannot read/);
  });

  it("adds up nested moves", () => {
    const root = svg(
      '<g transform="translate(100 50) scale(-2 2)"><g transform="translate(0 -1)"><path d=""/></g></g>',
    );
    const placed = placementOf(root.querySelector("path")!, root)!;
    expect(placed.anchor).toEqual({ x: 100, y: 50 });
    expect(applyMatrix(placed.matrix, { x: 3, y: 0 })).toEqual({
      x: 94,
      y: 48,
    });
    expect(
      placementOf(root.querySelector("g")!.parentElement!, root),
    ).toBeNull();
    expect(() => parseTransform("skewX(3)")).toThrow(/cannot read/);
  });
});
