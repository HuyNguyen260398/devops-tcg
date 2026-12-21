import { describe, expect, it } from "vitest";
import { HIGHWAY_ROW, LANDFORMS } from "./outskirts";
import {
  HABITATS,
  SCRUB_CLEAR,
  clashes,
  inFront,
  onHabitat,
  type Habitat,
} from "./wildlife";

describe("wildlife habitats", () => {
  it("has one habitat of each kind", () => {
    expect(HABITATS.map((h) => h.kind).sort()).toEqual([
      "den",
      "oasis",
      "prairie",
      "saguaro",
    ]);
  });

  it("keeps every habitat clear of the city, the highway and the rocks", () => {
    for (const h of HABITATS) expect(clashes(h), h.kind).toEqual([]);
  });

  it("notices a habitat moved where it must not stand", () => {
    const h: Habitat = HABITATS[0];
    expect(clashes({ ...h, centre: { col: 10, row: 10 } })).toContain("city");
    expect(
      clashes({ ...h, centre: { col: -30, row: HIGHWAY_ROW + 1 } }),
    ).toContain("highway");
    const rock = LANDFORMS.find((f) => f.kind === "mesa")!;
    expect(clashes({ ...h, centre: rock.centre }).join()).toMatch(/landform/);
  });

  it("keeps the scrub off the habitats", () => {
    expect(SCRUB_CLEAR.length).toBeGreaterThan(0);
    for (const s of SCRUB_CLEAR) expect(onHabitat(s.tile)).toBe(false);
  });

  it("puts habitats both behind the city and in front of it", () => {
    expect(HABITATS.some(inFront)).toBe(true);
    expect(HABITATS.some((h) => !inFront(h))).toBe(true);
  });
});
