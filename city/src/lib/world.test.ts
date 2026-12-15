import { conceptCards } from "@devops/concepts";
import { describe, expect, it } from "vitest";
import { districts } from "@/data/districts";
import { toTile } from "./iso";
import {
  WORLD_BOUNDS,
  WORLD_SIZE,
  buildingById,
  districtGround,
  districtLabelAt,
  worldBuildings,
} from "./world";

describe("world", () => {
  it("stands one building per concept", () => {
    expect(worldBuildings).toHaveLength(conceptCards.length);
  });

  it("lists buildings in painter's order", () => {
    const depths = worldBuildings.map(({ depth }) => depth);
    expect(depths).toEqual([...depths].sort((a, b) => a - b));
  });

  it("finds a building by its concept", () => {
    expect(buildingById("dns")?.district.id).toBe("relay");
    expect(buildingById("nope")).toBeUndefined();
  });

  it("puts every district on the world's ground", () => {
    for (const district of districts) {
      for (const corner of districtGround(district)) {
        const tile = toTile(corner);
        expect(tile.col).toBeGreaterThanOrEqual(-1e-9);
        expect(tile.row).toBeGreaterThanOrEqual(-1e-9);
        expect(tile.col).toBeLessThanOrEqual(WORLD_SIZE.cols + 1e-9);
        expect(tile.row).toBeLessThanOrEqual(WORLD_SIZE.rows + 1e-9);
      }
    }
  });

  it("leaves sky above the world for roofs and labels", () => {
    expect(WORLD_BOUNDS.minY).toBeLessThan(0);
    for (const district of districts) {
      const { y } = districtLabelAt(district);
      expect(y).toBeGreaterThan(WORLD_BOUNDS.minY);
      expect(y).toBeLessThan(WORLD_BOUNDS.maxY);
    }
  });

  it("aims at the middle of each building's ground", () => {
    const dns = buildingById("dns");
    expect(dns?.centre.y).toBeCloseTo(
      ((dns?.ground[0].y ?? 0) + (dns?.ground[2].y ?? 0)) / 2,
    );
  });
});
