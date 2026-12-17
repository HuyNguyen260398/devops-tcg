import { describe, expect, it } from "vitest";
import { WORLD_SIZE } from "@/lib/world";
import {
  DOORS,
  ROADS,
  crossesWall,
  doorOf,
  isRoad,
  route,
  tileKey,
} from "@/lib/roads";
import { districtById } from "./districts";
import { placements, worldTile } from "./placements";
import { SPAWN, TOWN_SQUARE } from "./roads";

// The city's road contract: one network, every building on it, and nothing
// paved where a building, the bay or a canal stands.
describe("the road network", () => {
  const roadTiles = [...ROADS.values()];

  it("stays inside the world", () => {
    for (const tile of roadTiles) {
      expect(tile.col, tileKey(tile)).toBeGreaterThanOrEqual(0);
      expect(tile.row, tileKey(tile)).toBeGreaterThanOrEqual(0);
      expect(tile.col, tileKey(tile)).toBeLessThan(WORLD_SIZE.cols);
      expect(tile.row, tileKey(tile)).toBeLessThan(WORLD_SIZE.rows);
    }
  });

  it("never paves a building's plot", () => {
    for (const placement of placements) {
      const { col, row } = worldTile(placement);
      for (let c = 0; c < placement.footprint.cols; c++) {
        for (let r = 0; r < placement.footprint.rows; r++) {
          expect(
            isRoad({ col: col + c, row: row + r }),
            `${placement.conceptId} at ${col + c},${row + r}`,
          ).toBe(false);
        }
      }
    }
  });

  it("gives every building a door on the road", () => {
    for (const placement of placements) {
      const door = doorOf(placement);
      expect(door, placement.conceptId).toBeDefined();
      expect(isRoad(door!), placement.conceptId).toBe(true);
    }
    expect(DOORS.size).toBe(placements.length);
  });

  it("connects every building to every other through the Town Square", () => {
    for (const [id, door] of DOORS) {
      expect(route(SPAWN, door), id).not.toBeNull();
    }
  });

  it("starts the avatar in the Town Square", () => {
    expect(ROADS.get(tileKey(SPAWN))?.kind).toBe("square");
    expect(SPAWN.col).toBeGreaterThanOrEqual(TOWN_SQUARE.col);
    expect(SPAWN.row).toBeGreaterThanOrEqual(TOWN_SQUARE.row);
  });

  it("keeps the harbour's bay unpaved", () => {
    const { origin } = districtById("harbour");
    for (let col = 7; col < 10; col++) {
      for (let row = 0; row < 4; row++) {
        expect(isRoad({ col: origin.col + col, row: origin.row + row })).toBe(
          false,
        );
      }
    }
  });

  it("crosses the quay's canal only on bridges", () => {
    const { origin } = districtById("quay");
    const crossings = roadTiles
      .filter((tile) => tile.district === "quay")
      .filter((tile) => tile.row - origin.row === 3)
      .map((tile) => tile.col - origin.col);
    expect(crossings).toEqual([0, 3, 6, 9]);
  });

  it.each(["medina", "castle"] as const)(
    "never crosses %s's back wall",
    (id) => {
      const { origin, size } = districtById(id);
      // Just inside and just outside the back edge, on the same lane.
      const inside = { col: origin.col + 3, row: origin.row };
      const outside = { col: origin.col + 3, row: origin.row - 1 };
      expect(crossesWall(inside, outside)).toBe(true);
      expect(crossesWall(outside, inside)).toBe(true);

      // A walk round the wall still gets in, by a front edge.
      const path = route(outside, inside);
      expect(path).not.toBeNull();
      for (const [i, tile] of path!.slice(1).entries()) {
        expect(crossesWall(path![i], tile)).toBe(false);
      }
      const front = { col: origin.col + size.cols - 1, row: inside.row };
      expect(isRoad(front)).toBe(true);
    },
  );
});
