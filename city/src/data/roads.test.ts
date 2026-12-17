import { describe, expect, it } from "vitest";
import { WORLD_SIZE } from "@/lib/world";
import { DOORS, ROADS, doorOf, isRoad, route, tileKey } from "@/lib/roads";
import { CITY_SIZE, RING } from "./cityGrid";
import { placements, worldTile } from "./placements";
import { LANE_EVERY, SPAWN, TOWN_SQUARE } from "./roads";

// The city's road contract: one network, every building on it, and nothing
// paved where a building stands.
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

  it("runs a lane every few tiles, from ring to ring", () => {
    for (let col = RING; col < CITY_SIZE.cols - RING; col += LANE_EVERY) {
      for (let row = 0; row < CITY_SIZE.rows; row++) {
        expect(isRoad({ col, row }), `${col},${row}`).toBe(true);
      }
    }
    for (let row = RING; row < CITY_SIZE.rows - RING; row += LANE_EVERY) {
      for (let col = 0; col < CITY_SIZE.cols; col++) {
        expect(isRoad({ col, row }), `${col},${row}`).toBe(true);
      }
    }
  });
});
