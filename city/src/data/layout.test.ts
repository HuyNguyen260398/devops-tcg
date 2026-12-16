import { conceptCards } from "@devops/concepts";
import { describe, expect, it } from "vitest";
import { GREY_ART } from "@/art/GreyArt";
import { artFor, missingArt, unknownArt } from "@/art/registry";
import { BUILDING_KINDS, BUILDING_SHAPES } from "./buildings";
import { DISTRICT_IDS, districtById, districts } from "./districts";
import {
  conceptFor,
  placementFor,
  placements,
  placementsIn,
  worldTile,
} from "./placements";

interface Rect {
  readonly col: number;
  readonly row: number;
  readonly cols: number;
  readonly rows: number;
}

const overlaps = (a: Rect, b: Rect, gap = 0): boolean =>
  a.col < b.col + b.cols + gap &&
  b.col < a.col + a.cols + gap &&
  a.row < b.row + b.rows + gap &&
  b.row < a.row + a.rows + gap;

const districtRect = (id: (typeof DISTRICT_IDS)[number]): Rect => {
  const { origin, size } = districtById(id);
  return { ...origin, ...size };
};

describe("city layout contract", () => {
  it("draws every building of a drawn district", () => {
    expect(missingArt()).toEqual([]);
  });

  it("draws nothing that is not placed", () => {
    expect(unknownArt()).toEqual([]);
  });

  it("catches a drawn district with a building left grey", () => {
    expect(missingArt(["village"], {})).toEqual([
      "container",
      "aws-lambda",
      "lambda-throttle",
    ]);
    expect(unknownArt({ "no-such-concept": GREY_ART })).toEqual([
      "no-such-concept",
    ]);
  });

  it("falls back to the grey block for an undrawn building", () => {
    expect(artFor("no-such-concept")).toBe(GREY_ART);
  });

  it("places every concept exactly once", () => {
    const placed = placements.map((placement) => placement.conceptId);

    expect(new Set(placed).size).toBe(placed.length);
    expect([...placed].sort()).toEqual(
      conceptCards.map((card) => card.id).sort(),
    );
  });

  it("resolves every placement to its card", () => {
    for (const placement of placements) {
      expect(conceptFor(placement).id).toBe(placement.conceptId);
    }
  });

  it("keeps every building inside its district", () => {
    for (const placement of placements) {
      const { size } = districtById(placement.district);
      const { tile, footprint } = placement;

      expect(tile.col).toBeGreaterThanOrEqual(0);
      expect(tile.row).toBeGreaterThanOrEqual(0);
      expect(tile.col + footprint.cols).toBeLessThanOrEqual(size.cols);
      expect(tile.row + footprint.rows).toBeLessThanOrEqual(size.rows);
    }
  });

  it("never stands two buildings on the same ground", () => {
    const rects = placements.map((placement) => ({
      id: placement.conceptId,
      ...worldTile(placement),
      ...placement.footprint,
    }));

    for (const [i, a] of rects.entries()) {
      for (const b of rects.slice(i + 1)) {
        expect(overlaps(a, b), `${a.id} overlaps ${b.id}`).toBe(false);
      }
    }
  });

  it("leaves a road at least two tiles wide between districts", () => {
    for (const [i, a] of DISTRICT_IDS.entries()) {
      for (const b of DISTRICT_IDS.slice(i + 1)) {
        expect(
          overlaps(districtRect(a), districtRect(b), 2),
          `${a} crowds ${b}`,
        ).toBe(false);
      }
    }
  });

  it("draws every building with a known shape", () => {
    for (const placement of placements) {
      expect(BUILDING_KINDS).toContain(placement.building);
    }
    expect(Object.keys(BUILDING_SHAPES).sort()).toEqual(
      [...BUILDING_KINDS].sort(),
    );
  });

  it("gives every building a landmark name", () => {
    for (const placement of placements) {
      expect(placement.landmark.trim().length).toBeGreaterThan(0);
      expect(placement.landmark.length).toBeLessThanOrEqual(48);
    }
  });

  it.each([
    ["relay", 8],
    ["medina", 10],
    ["castle", 14],
    ["quay", 9],
    ["harbour", 5],
    ["village", 3],
  ] as const)("houses the spec's number of concepts in %s", (id, count) => {
    expect(placementsIn(id)).toHaveLength(count);
  });

  it("keeps each card type in its own districts", () => {
    const homes: Record<string, string[]> = {
      NETWORK: ["relay", "medina"],
      SECURITY: ["castle"],
      PLATFORM: ["quay"],
      K8S: ["harbour"],
      COMPUTE: ["village"],
    };

    for (const placement of placements) {
      expect(homes[conceptFor(placement).type]).toContain(placement.district);
    }
  });

  it("describes every district", () => {
    expect(districts.map((district) => district.id)).toEqual([...DISTRICT_IDS]);
    for (const district of districts) {
      expect(district.blurb.length).toBeLessThanOrEqual(140);
      expect(district.colorToken).toBe(`district-${district.id}`);
    }
  });

  it("finds a placement by concept id", () => {
    expect(placementFor("dns")?.district).toBe("relay");
    expect(placementFor("nope")).toBeUndefined();
  });

  it("refuses an unknown district or concept", () => {
    expect(() => districtById("atlantis" as never)).toThrow(/Unknown district/);
    expect(() => conceptFor({ ...placements[0], conceptId: "nope" })).toThrow(
      /unknown concept/,
    );
  });
});
