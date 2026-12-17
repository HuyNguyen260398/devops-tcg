import { describe, expect, it } from "vitest";
import {
  MAX_TRIP,
  SPEED,
  facingBetween,
  joinRoute,
  nearestTile,
  planWalk,
  stanceAt,
  tripSpeed,
} from "./walk";

const line = (n: number) =>
  Array.from({ length: n + 1 }, (_, col) => ({ col, row: 0 }));

describe("walking", () => {
  it("walks at SPEED tiles a second on a short trip", () => {
    expect(tripSpeed(4)).toBe(SPEED);
    const walk = planWalk(line(4), 1000);

    expect(stanceAt(walk, 1000, "sw").at).toEqual({ col: 0, row: 0 });
    expect(stanceAt(walk, 1500, "sw").at).toEqual({ col: 2, row: 0 });
    expect(stanceAt(walk, 1500, "sw").done).toBe(false);
    expect(stanceAt(walk, 2000, "sw")).toEqual({
      at: { col: 4, row: 0 },
      facing: "se",
      done: true,
    });
  });

  it("speeds up so no trip lasts longer than MAX_TRIP seconds", () => {
    const walk = planWalk(line(60), 0);

    expect(walk.speed).toBe(60 / MAX_TRIP);
    expect(stanceAt(walk, MAX_TRIP * 1000, "se").done).toBe(true);
    expect(stanceAt(walk, MAX_TRIP * 1000 - 50, "se").done).toBe(false);
  });

  it("turns to face each leg of the route", () => {
    const walk = planWalk(
      [
        { col: 0, row: 0 },
        { col: 1, row: 0 },
        { col: 1, row: 1 },
        { col: 0, row: 1 },
        { col: 0, row: 0 },
      ],
      0,
    );
    const facingAt = (s: number) => stanceAt(walk, s * 1000, "se").facing;

    expect(facingAt(0.1)).toBe("se");
    expect(facingAt(0.35)).toBe("sw");
    expect(facingAt(0.6)).toBe("nw");
    expect(facingAt(0.9)).toBe("ne");
  });

  it("keeps its facing when it has nowhere to go", () => {
    expect(stanceAt(planWalk([{ col: 3, row: 2 }], 0), 0, "nw")).toEqual({
      at: { col: 3, row: 2 },
      facing: "nw",
      done: true,
    });
  });

  it("faces along a step's longer axis", () => {
    expect(facingBetween({ col: 0, row: 0 }, { col: -0.4, row: 0 })).toBe("nw");
    expect(facingBetween({ col: 0, row: 0 }, { col: 0, row: -1 })).toBe("ne");
  });

  it("rounds to the nearest tile", () => {
    expect(nearestTile({ col: 2.4, row: 6.6 })).toEqual({ col: 2, row: 7 });
  });

  describe("replanning mid-walk", () => {
    it("carries on when the new route goes the way it was heading", () => {
      const at = { col: 2.3, row: 0 };
      const route = [
        { col: 2, row: 0 },
        { col: 3, row: 0 },
        { col: 3, row: 1 },
      ];

      expect(joinRoute(at, route)).toEqual([at, ...route.slice(1)]);
    });

    it("walks back to the tile when the new route turns away", () => {
      const at = { col: 2.3, row: 0 };
      const route = [
        { col: 2, row: 0 },
        { col: 2, row: 1 },
      ];

      expect(joinRoute(at, route)).toEqual([at, ...route]);
    });

    it("starts from the route itself when already on its first tile", () => {
      const route = [
        { col: 2, row: 0 },
        { col: 1, row: 0 },
      ];

      expect(joinRoute({ col: 2, row: 0 }, route)).toEqual(route);
      expect(joinRoute({ col: 2, row: 0 }, [])).toEqual([]);
    });
  });
});
