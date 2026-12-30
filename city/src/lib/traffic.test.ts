import { describe, expect, it } from "vitest";
// Before what reads the second city's streets, which takes its tools from there.
import "@/components/useTowns";
import { lamps as cloudLamps, plots, roadPlan } from "@/towns/aws/layout";
import { bodyOf, clearance } from "./fleet";
import { HIGHWAY_ROW } from "./outskirts";
import { isRoad, roadNetwork, ROADS, tileKey } from "./roads";
import { LAMPS } from "./streets";
import {
  CARS,
  CAR_SPEED,
  LOOPS,
  carAt,
  carTile,
  inCloudCity,
  loopLength,
} from "./traffic";

const cloud = roadNetwork(roadPlan, plots);

const tiles = (seconds: number) =>
  CARS.map((car) => ({ ...carAt(car, seconds), look: car.look }));

describe("traffic", () => {
  it("drives every lane of every loop on carriageway, never the square", () => {
    for (const loop of LOOPS) {
      const car = CARS.find((c) => c.loop === loop)!;
      const length = loopLength(loop);
      for (let s = 0; s < length / CAR_SPEED; s += 0.1) {
        const tile = carTile(carAt(car, s));
        const there = inCloudCity(loop);
        const on = there ? cloud.isRoad(tile) : isRoad(tile);
        expect(on, `${loop.id} ${tile.col},${tile.row}`).toBe(true);
        const paving = there ? cloud.roads : ROADS;
        expect(paving.get(tileKey(tile))?.kind).not.toBe("square");
      }
    }
  });

  it("keeps the inner lane clockwise and the outer anticlockwise", () => {
    const ring = LOOPS.find((l) => l.id === "ring-inner")!;
    const car = CARS.find((c) => c.loop === ring)!;
    // Along the top of the ring, an inner-lane car heads down the columns.
    const top = carAt({ ...car, start: 1 }, 0);
    expect(top.facing).toBe("se");
    expect(top.at.row).toBeLessThan(2);
    // The outer lane starts at the bottom left and heads up the columns
    // along the bottom: the other way round.
    const outer = CARS.find((c) => c.loop.id === "ring-outer")!;
    const bottom = carAt({ ...outer, start: 1 }, 0);
    expect(bottom.facing).toBe("se");
    expect(bottom.at.row).toBeGreaterThan(20);
  });

  it("never lets two cars touch, whatever their length", () => {
    for (let s = 0; s < 120; s += 0.1) {
      const now = tiles(s);
      now.forEach((a, i) =>
        now
          .slice(i + 1)
          .forEach((b) => expect(clearance(a, b)).toBeGreaterThan(0)),
      );
    }
  });

  it("keeps long vehicles off the outer lanes, where they would swing over the kerb", () => {
    for (const { loop, look } of CARS)
      if (loop.id.endsWith("-outer"))
        expect(bodyOf(look).length, look).toBeLessThanOrEqual(1);
  });

  it("has four routes in Cloud City, which keep off the highway", () => {
    const there = CARS.filter(inCloudCity);
    expect(there).toHaveLength(16);
    expect(CARS).toHaveLength(26);
    for (const car of there)
      for (let s = 0; s < loopLength(car.loop) / CAR_SPEED; s += 0.25) {
        const { row } = carAt(car, s).at;
        const away = Math.max(HIGHWAY_ROW - row, row - (HIGHWAY_ROW + 2));
        expect(away, car.id).toBeGreaterThan(1);
      }
  });

  it("drives clear of the street lamps", () => {
    const lampsAt = [...LAMPS.map(({ at }) => at), ...cloudLamps];
    for (let s = 0; s < 120; s += 0.25) {
      for (const { at } of tiles(s)) {
        for (const lamp of lampsAt) {
          const near =
            Math.abs(at.col - lamp.col) < 0.3 &&
            Math.abs(at.row - lamp.row) < 0.3;
          expect(near).toBe(false);
        }
      }
    }
  });

  it("comes back to where it started after one loop", () => {
    for (const car of CARS) {
      const lap = loopLength(car.loop) / CAR_SPEED;
      const a = carAt(car, 0).at;
      const b = carAt(car, lap).at;
      expect(b.col).toBeCloseTo(a.col);
      expect(b.row).toBeCloseTo(a.row);
    }
  });
});
