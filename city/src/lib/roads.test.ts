import { describe, expect, it } from "vitest";
import { plotOf } from "@/data/cityGrid";
import { placementFor } from "@/data/placements";
import {
  DOORS,
  doorOf,
  isRoad,
  neighbours,
  roadNetwork,
  route,
  tileKey,
  type RoadPlan,
} from "./roads";

describe("route", () => {
  it("walks the shortest way along the road", () => {
    const path = route({ col: 0, row: 0 }, { col: 5, row: 0 });

    expect(path).toHaveLength(6);
    expect(path![0]).toEqual({ col: 0, row: 0 });
    expect(path!.at(-1)).toEqual({ col: 5, row: 0 });
  });

  it("takes one road step at a time", () => {
    const path = route(DOORS.get("dns")!, DOORS.get("aws-iam-role")!)!;

    for (const [i, tile] of path.slice(1).entries()) {
      const from = path[i];
      expect(
        Math.abs(tile.col - from.col) + Math.abs(tile.row - from.row),
      ).toBe(1);
      expect(isRoad(tile)).toBe(true);
    }
  });

  it("stays put for a trip to where it stands", () => {
    expect(route({ col: 0, row: 0 }, { col: 0, row: 0 })).toEqual([
      { col: 0, row: 0 },
    ]);
  });

  it("refuses an end that is off the road", () => {
    expect(route({ col: 0, row: 0 }, { col: -3, row: 0 })).toBeNull();
    expect(route({ col: -3, row: 0 }, { col: 0, row: 0 })).toBeNull();
  });
});

describe("neighbours", () => {
  it("lists only road tiles one step away", () => {
    for (const next of neighbours({ col: 0, row: 0 })) {
      expect(isRoad(next)).toBe(true);
      expect(next.col + next.row).toBe(1);
    }
  });
});

describe("doorOf", () => {
  it("puts a door under the front-left edge by default", () => {
    const dns = placementFor("dns")!;
    expect(doorOf(dns)).toEqual(DOORS.get("dns"));
  });

  it("tries the front-right edge first for a building facing right", () => {
    // A plot beside the square has roads on both of its front edges.
    const beside = {
      ...placementFor("dns")!,
      tile: plotOf({ col: 4, row: 4 }),
    };
    const left = doorOf({ ...beside, facing: "left" })!;
    const right = doorOf({ ...beside, facing: "right" })!;

    expect(right).not.toEqual(left);
  });

  it("stands the left door below the plot, and the right one beside it", () => {
    const plot = {
      tile: { col: 4, row: 4 },
      footprint: { cols: 2, rows: 2 },
    };
    const everywhere = () => true;

    expect(doorOf(plot, everywhere)!.row).toBe(6);
    expect(doorOf({ ...plot, facing: "right" }, everywhere)!.col).toBe(6);
  });
});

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
