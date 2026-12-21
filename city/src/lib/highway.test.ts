import { describe, expect, it } from "vitest";
import {
  DESERT_SPEED,
  GAP,
  HIGHWAY_CARS,
  LANES,
  STEP,
  ZONES,
  advanceHighway,
  colAt,
  highwayStance,
  speedAt,
  startHighway,
  stepHighway,
} from "./highway";
import { HIGHWAY_ROW } from "./outskirts";
import { CARS, CAR_SPEED, carAt } from "./traffic";

const gap = (
  a: { col: number; row: number },
  b: { col: number; row: number },
) => Math.abs(a.col - b.col) + Math.abs(a.row - b.row);

// Twenty minutes of traffic, sampled every step.
const drive = (() => {
  const state = startHighway();
  let closest = Infinity;
  let longestWait = 0;
  let stoppedInZone = false;
  const waits = HIGHWAY_CARS.map(() => 0);
  const trips = HIGHWAY_CARS.map(() => 0);
  for (let k = 0; k < 20 * 60 * 30; k++) {
    const before = [...state.at];
    stepHighway(state);
    const highway = HIGHWAY_CARS.map((_, i) => highwayStance(state, i).at);
    const town = CARS.map((car) => carAt(car, state.time).at);
    highway.forEach((p, i) => {
      const lane = HIGHWAY_CARS[i].lane;
      if (state.at[i] < before[i]) trips[i] += 1;
      if (state.at[i] === before[i]) {
        waits[i] += STEP;
        longestWait = Math.max(longestWait, waits[i]);
        if (
          ZONES[lane.id].some(
            (z) => state.at[i] >= z.from && state.at[i] <= z.to,
          )
        )
          stoppedInZone = true;
      } else waits[i] = 0;
      [...town, ...highway.slice(i + 1)].forEach((q) => {
        closest = Math.min(closest, gap(p, q));
      });
    });
  }
  return { closest, longestWait, stoppedInZone, trips };
})();

describe("highway traffic", () => {
  it("keeps right: in heads south-east on the far lane", () => {
    const into = LANES.find((l) => l.id === "in")!;
    const out = LANES.find((l) => l.id === "out")!;
    expect(into.facing).toBe("se");
    expect(out.facing).toBe("nw");
    expect(into.row).toBe(HIGHWAY_ROW + 1.5);
    expect(out.row).toBe(HIGHWAY_ROW + 0.5);
    expect(HIGHWAY_CARS.filter((c) => c.lane === into)).toHaveLength(4);
    expect(HIGHWAY_CARS.filter((c) => c.lane === out)).toHaveLength(4);
  });

  it("drives at town speed near town and fast out in the desert", () => {
    for (let col = -4; col <= 40; col++) expect(speedAt(col)).toBe(CAR_SPEED);
    expect(speedAt(-18)).toBe(DESERT_SPEED);
    expect(speedAt(36 + 18)).toBe(DESERT_SPEED);
    expect(speedAt(-300)).toBe(DESERT_SPEED);
  });

  it("gives way at the ring avenue and round the Town Square", () => {
    for (const lane of LANES) {
      const cols = ZONES[lane.id].map((z) =>
        [colAt(lane, z.from), colAt(lane, z.to)].sort((a, b) => a - b),
      );
      const covers = (col: number) =>
        cols.some(([a, b]) => col >= a && col <= b);
      // The ring avenue's two lanes on both sides, and the Square's sides.
      for (const col of [0.5, 1.5, 12.5, 18, 23.5, 34.5, 35.5])
        expect(covers(col), `${lane.id} ${col}`).toBe(true);
      // Out in the desert there is nothing to give way to.
      expect(covers(-10)).toBe(false);
      expect(covers(46)).toBe(false);
    }
  });

  it("never lets a car meet another in twenty minutes", () => {
    expect(drive.closest).toBeGreaterThan(GAP);
  });

  it("keeps every car moving: trips done, short waits", () => {
    for (const n of drive.trips) expect(n).toBeGreaterThanOrEqual(2);
    expect(drive.longestWait).toBeLessThan(5);
  });

  it("never stops a car where town cars drive", () => {
    expect(drive.stoppedInZone).toBe(false);
  });

  it("catches up in one call exactly as step by step", () => {
    const a = startHighway();
    advanceHighway(a, 60);
    const b = startHighway();
    for (let k = 0; k < 60 / STEP - 1e-6; k++) stepHighway(b);
    expect(a.at).toEqual(b.at);
    expect(a.time).toBeCloseTo(b.time);
  });
});
