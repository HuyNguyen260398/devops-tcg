import { conceptCards } from "@devops/concepts";
import { describe, expect, it } from "vitest";
import { GREY_ART } from "@/art/GreyArt";
import { artFor, missingArt, unknownArt } from "@/art/registry";
import { BUILDING_KINDS, BUILDING_SHAPES } from "./buildings";
import {
  BUILDING_CELLS,
  CELLS,
  CITY_SIZE,
  PARK_CELLS,
  SQUARE_CELLS,
  STREET_CELLS,
  STREET_DISTRICT,
  mixDistricts,
  plotOf,
} from "./cityGrid";
import { DISTRICT_IDS, districtById, districts } from "./districts";
import {
  conceptFor,
  placementFor,
  placements,
  placementsIn,
  worldTile,
} from "./placements";
import { SPAWN } from "./roads";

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

  it("stands every building on a plot of the city grid", () => {
    const plots = BUILDING_CELLS.map(plotOf);
    for (const { conceptId, tile, footprint } of placements) {
      expect(
        plots.some((plot) => plot.col === tile.col && plot.row === tile.row),
        conceptId,
      ).toBe(true);
      expect(tile.col + footprint.cols).toBeLessThanOrEqual(CITY_SIZE.cols);
      expect(tile.row + footprint.rows).toBeLessThanOrEqual(CITY_SIZE.rows);
    }
  });

  it("has exactly one cell for every building once the square and parks are kept", () => {
    expect(BUILDING_CELLS).toHaveLength(
      CELLS.cols * CELLS.rows -
        SQUARE_CELLS.cols * SQUARE_CELLS.rows -
        PARK_CELLS.length,
    );
    expect(BUILDING_CELLS).toHaveLength(placements.length);
  });

  it("stands a street of eleven cells either side of the seven rows round the square", () => {
    expect(CITY_SIZE).toEqual({ cols: 36, rows: 32 });
    expect(SPAWN).toEqual({ col: 18, row: 16 });
  });

  it("lines the street with its own district, in tour order", () => {
    expect(placementsIn(STREET_DISTRICT).map(({ tile }) => tile)).toEqual(
      STREET_CELLS.map(plotOf),
    );
    expect(STREET_CELLS.every(({ row }) => row === 0)).toBe(true);
  });

  // Where these stood before the street had a building on it.
  it("moves no other building when the street fills", () => {
    expect(placementFor("ssl")?.tile).toEqual(plotOf({ col: 0, row: 1 }));
    expect(placementFor("jwt")?.tile).toEqual(plotOf({ col: 10, row: 1 }));
    expect(placementFor("prometheus")?.tile).toEqual(
      plotOf({ col: 7, row: 5 }),
    );
    expect(placementFor("blast-radius")?.tile).toEqual(
      plotOf({ col: 10, row: 7 }),
    );
  });

  it("mixes the styles: off the street, no two neighbours share a district", () => {
    const at = (cell: { col: number; row: number }) => {
      const plot = plotOf(cell);
      return placements.find(
        ({ tile }) => tile.col === plot.col && tile.row === plot.row,
      );
    };
    for (const cell of BUILDING_CELLS) {
      const here = at(cell)!;
      for (const [dc, dr] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
      ]) {
        const beside = { col: cell.col + dc, row: cell.row + dr };
        if (
          !BUILDING_CELLS.some(
            (c) => c.col === beside.col && c.row === beside.row,
          )
        )
          continue;
        const next = at(beside)!;
        if (
          here.district === STREET_DISTRICT &&
          next.district === STREET_DISTRICT
        )
          continue;
        expect(
          next.district,
          `${here.conceptId} beside ${next.conceptId}`,
        ).not.toBe(here.district);
      }
    }
  });

  it("falls back rather than fail when mixing cannot keep neighbours apart", () => {
    const cells = [
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 2, row: 0 },
    ];
    expect(mixDistricts([["relay", 3]], cells)).toEqual([
      "relay",
      "relay",
      "relay",
    ]);
    expect(
      mixDistricts(
        [
          ["relay", 2],
          ["castle", 1],
        ],
        cells,
      ),
    ).toEqual(["relay", "castle", "relay"]);
    expect(() => mixDistricts([["relay", 1]], cells)).toThrow(/More cells/);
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
    ["alpine", 8],
    ["aqueduct", 7],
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
      RELIABILITY: ["alpine"],
      SCALING: ["aqueduct"],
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
