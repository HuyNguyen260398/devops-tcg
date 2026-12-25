import { describe, expect, it } from "vitest";
import { plotOf } from "@/data/cityGrid";
import { placementFor } from "@/data/placements";
import { DOORS, doorOf, isRoad, neighbours, route } from "./roads";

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
});
