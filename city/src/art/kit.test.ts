import { describe, expect, it } from "vitest";
import { footprintCorners, worldBounds, type ScreenPoint } from "@/lib/iso";
import {
  awning,
  ball,
  box,
  cylinder,
  dome,
  dutchGable,
  gable,
  hip,
  hull,
  onCylinder,
  opening,
  OutOfPlotError,
  parapet,
  polysIn,
  project,
  ring,
  stair,
  taper,
  Z_UNIT,
  type Frame,
} from "./kit";

const ground = footprintCorners({ col: 15, row: 18 }, { cols: 2, rows: 2 });
const frame: Frame = { origin: ground[0], size: { cols: 2, rows: 2 } };
const plot = worldBounds(ground);

const insidePlotColumn = (points: readonly ScreenPoint[]) => {
  for (const { x, y } of points) {
    expect(x).toBeGreaterThanOrEqual(plot.minX - 1e-6);
    expect(x).toBeLessThanOrEqual(plot.maxX + 1e-6);
    // Anything may rise above the plot, nothing may sink below it.
    expect(y).toBeLessThanOrEqual(plot.maxY + 1e-6);
  }
};

const pathPoints = (d: string): ScreenPoint[] => {
  const numbers = d.match(/-?\d+(\.\d+)?(e-?\d+)?/g)?.map(Number) ?? [];
  const points: ScreenPoint[] = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) {
    points.push({ x: numbers[i], y: numbers[i + 1] });
  }
  return points;
};

describe("art kit", () => {
  it("puts the plot's corners where the iso grid does", () => {
    const { top } = box(frame, { u: 0, v: 0, w: 2, d: 2, h: 0 });

    expect(top).toEqual(ground);
  });

  it("raises a point one tile height per unit of z", () => {
    const low = project(frame, { u: 1, v: 1, z: 0 });
    const high = project(frame, { u: 1, v: 1, z: 2 });

    expect(low.x).toBe(high.x);
    expect(low.y - high.y).toBe(2 * Z_UNIT);
  });

  it.each([
    { u: -0.1, v: 0, z: 0 },
    { u: 0, v: 2.1, z: 0 },
    { u: 1, v: 1, z: -0.5 },
  ])("refuses to draw outside the plot at %o", (point) => {
    expect(() => project(frame, point)).toThrow(OutOfPlotError);
  });

  it("gives a box's visible faces the far edges", () => {
    const block = { u: 0.5, v: 0.5, w: 1, d: 1, h: 1 };
    const { left, right } = box(frame, block);

    expect(left[0]).toEqual(project(frame, { u: 0.5, v: 1.5, z: 0 }));
    expect(right[0]).toEqual(project(frame, { u: 1.5, v: 0.5, z: 0 }));
  });

  it("keeps every primitive inside the plot's column", () => {
    const block = { u: 0.3, v: 0.3, w: 1.2, d: 1.2, h: 1.4 };
    const shapes = [
      ...Object.values(box(frame, block)),
      ...Object.values(parapet(frame, block)),
      ...Object.values(gable(frame, block, { rise: 0.6, axis: "u" })),
      ...Object.values(gable(frame, block, { rise: 0.6, axis: "v" })),
      ...hip(frame, block, 0.8),
      awning(frame, block, "left", {
        at: 0.2,
        width: 0.6,
        up: 1,
        depth: 0.3,
        drop: 0.2,
      }),
      stair(frame, block, "right", { from: 0.1, to: 1.1, steps: 5 }).side,
      hull(frame, {
        u: 0.2,
        v: 0.4,
        length: 1.5,
        beam: 0.6,
        freeboard: 0.4,
        sheer: 0.3,
      }).deck,
    ];

    for (const points of shapes) insidePlotColumn(points);
    const body = cylinder(frame, { u: 1, v: 1, z: 0, r: 0.4, h: 1 }).body;
    const [, left, right] =
      body.match(/^M (\S+) .* L (\S+) \S+ Z$/)?.map(Number) ?? [];
    expect(left).toBeGreaterThanOrEqual(plot.minX);
    expect(right).toBeLessThanOrEqual(plot.maxX);
  });

  it("refuses a cylinder that spills off the plot", () => {
    expect(() => cylinder(frame, { u: 1.8, v: 1, z: 0, r: 0.4, h: 1 })).toThrow(
      OutOfPlotError,
    );
  });

  it("cuts an opening within its face", () => {
    const block = { u: 0.3, v: 0.3, w: 1.2, d: 1.2, h: 1.4 };
    const face = box(frame, block).left;
    const faceBounds = worldBounds(face);
    const door = pathPoints(
      opening(frame, block, "left", {
        at: 0.4,
        width: 0.3,
        bottom: 0,
        height: 0.8,
      }),
    );

    for (const { x, y } of door) {
      expect(x).toBeGreaterThanOrEqual(faceBounds.minX);
      expect(x).toBeLessThanOrEqual(faceBounds.maxX);
      expect(y).toBeGreaterThanOrEqual(faceBounds.minY);
      expect(y).toBeLessThanOrEqual(faceBounds.maxY);
    }
  });

  it("refuses an opening that runs off its face", () => {
    const block = { u: 0.3, v: 0.3, w: 1.2, d: 1.2, h: 1.4 };

    expect(() =>
      opening(frame, block, "right", {
        at: 1,
        width: 0.5,
        bottom: 0,
        height: 0.8,
      }),
    ).toThrow(OutOfPlotError);
  });

  it("rounds an arched opening's head", () => {
    const block = { u: 0.3, v: 0.3, w: 1.2, d: 1.2, h: 1.4 };
    const place = { at: 0.4, width: 0.3, bottom: 0, height: 0.8 };

    expect(opening(frame, block, "left", place)).not.toContain("Q");
    expect(opening(frame, block, "left", place, { arch: true })).toContain("Q");
  });

  it("gives a stair one tread line fewer than it has steps", () => {
    const block = { u: 0.3, v: 0.3, w: 1.2, d: 1.2, h: 1.4 };

    expect(
      stair(frame, block, "left", { from: 0.1, to: 1, steps: 6 }).treads,
    ).toHaveLength(5);
  });

  it("raises a boat's bow above its stern", () => {
    const { deck, side, stripe } = hull(frame, {
      u: 0.2,
      v: 0.4,
      length: 1.5,
      beam: 0.6,
      freeboard: 0.4,
      sheer: 0.3,
    });
    const bow = deck[2];
    const level = project(frame, { u: 1.7, v: 0.7, z: 0.4 });

    expect(bow.x).toBeCloseTo(level.x);
    expect(bow.y).toBeCloseTo(level.y - 0.3 * Z_UNIT);
    expect(side).toMatch(/^M .* Z$/);
    expect(stripe).toMatch(/^M /);
  });
});

describe("round shapes", () => {
  const tower = { u: 1, v: 1, z: 0, r: 0.5 };

  it("puts the front of a cylinder straight below its centre", () => {
    const centre = project(frame, tower);
    const front = onCylinder(frame, tower, Math.PI / 2, 0);

    expect(front.x).toBeCloseTo(centre.x);
    expect(front.y).toBeGreaterThan(centre.y);
  });

  it("raises a wall point one tile height per unit", () => {
    const low = onCylinder(frame, tower, 1, 0);
    const high = onCylinder(frame, tower, 1, 1);

    expect(low.y - high.y).toBeCloseTo(Z_UNIT);
  });

  it("refuses a ring that spills off the plot", () => {
    expect(() => ring(frame, { u: 0.2, v: 1, z: 0, r: 0.5 })).toThrow(
      OutOfPlotError,
    );
    expect(ring(frame, tower)).toMatch(/^M .* Z$/);
  });
});

describe("balls", () => {
  it("draws a ball as a closed circle and refuses one off the plot", () => {
    const at = { u: 1, v: 1, z: 1, r: 0.4 };
    const d = ball(frame, at);
    const centre = project(frame, at);
    const radius = (0.4 * 64) / Math.SQRT2;

    expect(d).toMatch(/^M .* Z$/);
    expect(d).toContain(`A ${radius} ${radius} 0 1 0`);
    expect(pathPoints(d)[0].x).toBeCloseTo(centre.x - radius);
    expect(() => ball(frame, { u: 0.2, v: 1, z: 0, r: 0.5 })).toThrow(
      OutOfPlotError,
    );
  });
});

describe("Dutch gables", () => {
  const house = { u: 0.5, v: 0.5, z: 0, w: 1, d: 1, h: 1 };

  it("climbs a stepped gable in even risers to a flat cap", () => {
    const front = dutchGable(frame, house, {
      kind: "step",
      rise: 0.8,
      steps: 3,
    });
    const base = project(frame, { u: 0.5, v: 1.5, z: 1 });
    const run = (0.5 - 0.12) / 3;
    const capLeft = project(frame, { u: 0.5 + 3 * run, v: 1.5, z: 1.8 });
    const firstStep = project(frame, { u: 0.5, v: 1.5, z: 1.2 });

    expect(front).toHaveLength(2 + 3 * 4 + 2);
    expect(front[0]).toEqual(base);
    expect(front[1]).toEqual(firstStep);
    expect(front[7]).toEqual(capLeft);
    expect(front[8].y - front[7].y).toBeCloseTo(((1 - 6 * run) * Z_UNIT) / 2);
  });

  it("gives a neck gable a pointed pediment in the middle", () => {
    const front = dutchGable(frame, house, { kind: "neck", rise: 1 });
    const apex = project(frame, { u: 1, v: 1.5, z: 2 });

    expect(front).toHaveLength(9);
    expect(front[4]).toEqual(apex);
  });

  it("refuses a gable that leaves the plot", () => {
    expect(() =>
      dutchGable(frame, { ...house, w: 2 }, { kind: "step", rise: 0.5 }),
    ).toThrow(OutOfPlotError);
  });
});

describe("tapering towers", () => {
  it("narrows from foot to head", () => {
    const d = taper(frame, { u: 1, v: 1, z: 0, r: 0.5, h: 1, top: 0.3 });
    const xs = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) =>
      Number(m[1]),
    );
    const footWidth = Math.abs(xs[8] - xs[0]);
    const headWidth = Math.abs(xs[17] - xs[9]);

    expect(headWidth / footWidth).toBeCloseTo(0.6);
  });

  it("refuses a tower whose foot spills off the plot", () => {
    expect(() =>
      taper(frame, { u: 0.2, v: 1, z: 0, r: 0.5, h: 1, top: 0.3 }),
    ).toThrow(OutOfPlotError);
  });
});

describe("domes and pointed arches", () => {
  const numbers = (d: string) =>
    [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({
      x: Number(m[1]),
      y: Number(m[2]),
    }));

  it("raises a dome's crown its rise above the centre of its base", () => {
    const d = dome(frame, { u: 1, v: 1, z: 0.5, r: 0.4, rise: 0.6 });
    const centre = project(frame, { u: 1, v: 1, z: 0.5 });
    const top = Math.min(...numbers(d).map(({ y }) => y));

    expect(centre.y - top).toBeCloseTo(0.6 * Z_UNIT);
  });

  it("refuses a dome wider than its plot", () => {
    expect(() =>
      dome(frame, { u: 0.2, v: 1, z: 0, r: 0.4, rise: 0.4 }),
    ).toThrow(OutOfPlotError);
  });

  it("points an arch's head above a round one", () => {
    const block = { u: 0.5, v: 0.5, z: 0, w: 1, d: 1, h: 1 };
    const place = { at: 0.3, width: 0.4, bottom: 0, height: 0.6 };
    const round = opening(frame, block, "left", place, { arch: true });
    const pointed = opening(frame, block, "left", place, { pointed: true });

    expect(pointed).toMatch(/Q .* Q /);
    expect(Math.min(...numbers(pointed).map(({ y }) => y))).toBeLessThan(
      Math.min(...numbers(round).map(({ y }) => y)),
    );
  });
});

describe("horseshoe arches", () => {
  it("swells the head past its jambs", () => {
    const block = { u: 0.5, v: 0.5, z: 0, w: 1, d: 1, h: 1 };
    const d = opening(
      frame,
      block,
      "left",
      { at: 0.3, width: 0.4, bottom: 0, height: 0.6 },
      { horseshoe: true },
    );
    const [, curve = ""] = d.match(/ C ([^Z]+) Z/) ?? [];
    const [c1x, , c2x] = curve.split(" ").map(Number);
    const jambs = [...d.matchAll(/[ML] (-?[\d.]+) /g)].map((m) => Number(m[1]));

    expect(Math.max(c1x, c2x)).toBeGreaterThan(Math.max(...jambs));
    expect(Math.min(c1x, c2x)).toBeLessThan(Math.min(...jambs));
  });
});

describe("polysIn", () => {
  it("finds every polygon however deeply it is nested", () => {
    const a = [{ x: 0, y: 0 }];
    const b = [
      { x: 1, y: 1 },
      { x: 2, y: 2 },
    ];
    expect(polysIn({ one: a, many: [{ two: b }], label: "x", n: 3 })).toEqual([
      a,
      b,
    ]);
    expect(polysIn([])).toEqual([]);
  });
});
