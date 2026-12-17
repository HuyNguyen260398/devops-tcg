import { conceptCards } from "@devops/concepts";
import { describe, expect, it } from "vitest";
import { districts } from "@/data/districts";
import { worldTile } from "@/data/placements";
import { toTile } from "./iso";
import { ROADS } from "./roads";
import {
  WORLD_BOUNDS,
  WORLD_SIZE,
  buildingById,
  districtGround,
  districtLabelAt,
  walkerSlot,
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

  describe("the walker's place in the painter's order", () => {
    const big = worldBuildings.findIndex(
      ({ placement }) =>
        placement.footprint.cols >= 2 && placement.footprint.rows >= 2,
    );
    const { placement } = worldBuildings[big];
    const tile = worldTile(placement);
    const { cols, rows } = placement.footprint;

    it("passes behind a building along its back", () => {
      expect(
        walkerSlot({ col: tile.col, row: tile.row - 1 }),
      ).toBeLessThanOrEqual(big);
      expect(
        walkerSlot({ col: tile.col - 1, row: tile.row }),
      ).toBeLessThanOrEqual(big);
    });

    it("stands in front of its front faces, all along them", () => {
      expect(
        walkerSlot({ col: tile.col + cols, row: tile.row }),
      ).toBeGreaterThan(big);
      expect(
        walkerSlot({ col: tile.col, row: tile.row + rows }),
      ).toBeGreaterThan(big);
    });

    it("never draws a building over the walker in front of it, or the walker over one in front of it, anywhere on the road", () => {
      for (const road of ROADS.values()) {
        const slot = walkerSlot(road);
        const x = road.col - road.row;
        worldBuildings.forEach(({ placement: p }, i) => {
          const t = worldTile(p);
          const left = t.col - t.row - p.footprint.rows;
          const right = t.col + p.footprint.cols - t.row;
          if (!(x + 1 > left && x - 1 < right)) return;
          const inFront =
            road.col >= t.col + p.footprint.cols ||
            road.row >= t.row + p.footprint.rows;
          if (inFront)
            expect(slot, `${road.col},${road.row}`).toBeGreaterThan(i);
          else
            expect(
              slot,
              `${road.col},${road.row} behind ${p.conceptId}`,
            ).toBeLessThanOrEqual(i);
        });
      }
    });
  });
});
