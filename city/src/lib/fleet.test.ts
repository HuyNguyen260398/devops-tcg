import { describe, expect, it } from "vitest";
import { LOOK_IDS, LOOKS, bodyOf, clearance, reachOf } from "./fleet";
import { HIGHWAY_CARS } from "./highway";
import { CARS } from "./traffic";

describe("the fleet", () => {
  it("has every look out on the road", () => {
    const driven = new Set([...CARS, ...HIGHWAY_CARS].map(({ look }) => look));
    expect([...driven].sort()).toEqual([...LOOK_IDS].sort());
  });

  it("mixes the kinds: no two alike follow each other in a lane", () => {
    const lanes = new Map<unknown, string[]>();
    CARS.forEach(({ loop, look }) =>
      lanes.set(loop, [...(lanes.get(loop) ?? []), LOOKS[look].kind]),
    );
    HIGHWAY_CARS.forEach(({ lane, look }) =>
      lanes.set(lane, [...(lanes.get(lane) ?? []), LOOKS[look].kind]),
    );
    for (const kinds of lanes.values())
      kinds.forEach((kind, i) =>
        expect(kind).not.toBe(kinds[(i + 1) % kinds.length]),
      );
  });

  it("turns a body with its facing", () => {
    const { length, width } = bodyOf("bus");
    expect(reachOf({ look: "bus", facing: "se" })).toEqual({
      col: length / 2,
      row: width / 2,
    });
    expect(reachOf({ look: "bus", facing: "ne" })).toEqual({
      col: width / 2,
      row: length / 2,
    });
  });

  it("measures the space between bodies, not centres", () => {
    const at = (col: number, row: number) => ({ col, row });
    const bus = { look: "bus", facing: "se", at: at(0, 0) } as const;
    const next = { look: "bus", facing: "se", at: at(2, 0) } as const;
    expect(clearance(bus, next)).toBeCloseTo(0.6);
    const beside = { look: "bus", facing: "nw", at: at(0, 1) } as const;
    expect(clearance(bus, beside)).toBeCloseTo(0.5);
    const across = { look: "bus", facing: "sw", at: at(0.9, 0.9) } as const;
    expect(clearance(bus, across)).toBeLessThan(0);
  });
});
