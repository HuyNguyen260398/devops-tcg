import { describe, expect, it } from "vitest";
import { placements, placementsIn } from "@/data/placements";
import { SPAWN } from "@/data/roads";
import {
  WORLD_BOUNDS,
  WORLD_SIZE,
  buildingOn,
  worldBuildings,
} from "@/lib/world";
import { devops } from "./devops";

describe("DevOps City as a town", () => {
  it("holds every building, back to front", () => {
    expect(devops.buildings).toHaveLength(99);
    expect(devops.buildings.map(({ id }) => id)).toEqual(
      worldBuildings.map(({ concept }) => concept.id),
    );
    expect(devops.byId("dns")).toMatchObject({
      title: "DNS",
      group: { id: "relay", title: "Relay Bazaar" },
    });
    expect(devops.byId("aws/s3")).toBeUndefined();
  });

  it("covers the ground it always has", () => {
    expect(devops.ground).toEqual({ col: 0, row: 0, ...WORLD_SIZE });
    expect(devops.bounds).toEqual(WORLD_BOUNDS);
    expect(devops.spawn).toEqual(SPAWN);
  });

  it("walks each district's tour, round and round", () => {
    for (const { conceptId, district } of placements) {
      const tour = placementsIn(district).map((p) => p.conceptId);
      const at = tour.indexOf(conceptId);
      const { previous, next } = devops.around(conceptId);
      expect(next.id).toBe(tour[(at + 1) % tour.length]);
      expect(previous.id).toBe(tour[(at - 1 + tour.length) % tour.length]);
    }
  });

  it("knows whose plot a tile is on", () => {
    for (let col = 0; col < WORLD_SIZE.cols; col++)
      for (let row = 0; row < WORLD_SIZE.rows; row++)
        expect(devops.on({ col, row })?.id).toBe(
          buildingOn({ col, row })?.concept.id,
        );
  });
});
