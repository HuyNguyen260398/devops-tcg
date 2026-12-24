import { describe, expect, it } from "vitest";
import { bodyOf, clearance } from "./fleet";
import { isRoad, ROADS, tileKey } from "./roads";
import { LAMPS } from "./streets";
import { CARS, CAR_SPEED, LOOPS, carAt, carTile, loopLength } from "./traffic";

const tiles = (seconds: number) =>
  CARS.map((car) => ({ ...carAt(car, seconds), look: car.look }));

describe("traffic", () => {
  it("drives every lane of every loop on carriageway, never the square", () => {
    for (const loop of LOOPS) {
      const car = CARS.find((c) => c.loop === loop)!;
      const length = loopLength(loop);
      for (let s = 0; s < length / CAR_SPEED; s += 0.1) {
        const tile = carTile(carAt(car, s));
        expect(isRoad(tile), `${loop.id} ${tile.col},${tile.row}`).toBe(true);
        expect(ROADS.get(tileKey(tile))?.kind).not.toBe("square");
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

  it("drives clear of the street lamps", () => {
    for (let s = 0; s < 120; s += 0.25) {
      for (const { at } of tiles(s)) {
        for (const lamp of LAMPS) {
          const near =
            Math.abs(at.col - lamp.at.col) < 0.3 &&
            Math.abs(at.row - lamp.at.row) < 0.3;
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
