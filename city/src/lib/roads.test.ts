import { describe, expect, it } from "vitest";
import { roadNetwork, tileKey, type RoadPlan } from "./roads";

const GROUND = { col: 100, row: -20, cols: 12, rows: 10 };
const PLAN: RoadPlan = {
  ground: GROUND,
  avenues: [
    { ...GROUND, rows: 2 },
    { ...GROUND, row: -12, rows: 2 },
    { ...GROUND, cols: 2 },
    { ...GROUND, col: 110, cols: 2 },
  ],
  square: { col: 0, row: 0, cols: 0, rows: 0 },
  plaza: [],
  colBands: [{ from: 105, width: 2 }],
  rowBands: [],
};
const PLOT = {
  id: "a",
  tile: { col: 103, row: -17 },
  footprint: { cols: 2, rows: 2 },
};

describe("a road network anywhere on the map", () => {
  const net = roadNetwork(PLAN, [PLOT]);

  it("paves the ring and the lanes, and nothing between them", () => {
    expect(net.isRoad({ col: 100, row: -20 })).toBe(true);
    expect(net.isRoad({ col: 103, row: -17 })).toBe(false);
    expect(net.roads.get("105,-15")?.kind).toBe("street");
    expect(net.roads.get("100,-20")?.kind).toBe("avenue");
  });

  it("gives a building a door the ring can reach", () => {
    const door = net.doors.get("a")!;
    expect(net.route({ col: 100, row: -20 }, door)).not.toBeNull();
    expect(net.buildingsAtDoor(door)).toEqual(["a"]);
  });

  it("stops the lanes at the square, and lets only its plaza be walked", () => {
    const square = { col: 103, row: -16, cols: 6, rows: 3 };
    const plaza = { col: 105, row: -16 };
    const { roads } = roadNetwork({ ...PLAN, square, plaza: [plaza] }, []);
    const inSquare = [...roads.values()].filter(
      ({ col, row }) => col >= 103 && col < 109 && row >= -16 && row < -13,
    );
    expect(inSquare).toEqual([{ ...plaza, kind: "square" }]);
    expect(roads.has(tileKey({ col: 105, row: -17 }))).toBe(true);
  });
});
