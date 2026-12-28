import { describe, expect, it } from "vitest";
import { AWS_GROUND } from "@/towns/aws/place";
import { clearingFor, inTheWayOf } from "./clearing";
import { LANDFORMS, POLES } from "./outskirts";
import { HABITATS, SCRUB_CLEAR } from "./wildlife";

const { col, row, cols, rows } = AWS_GROUND;
const near = (p: { col: number; row: number }, margin: number) =>
  p.col > col - margin &&
  p.col < col + cols + margin &&
  p.row > row - margin &&
  p.row < row + rows + margin;

describe("the clearing for a second city", () => {
  const { landforms, scrub, poles } = inTheWayOf(AWS_GROUND);

  it("takes only what stands there", () => {
    expect(landforms.size).toBe(7);
    expect(SCRUB_CLEAR.filter((s) => scrub.has(s))).toHaveLength(33);
    expect(poles.size).toBe(6);
  });

  it("leaves nothing of the desert on the city's ground", () => {
    LANDFORMS.filter((f) => !landforms.has(f)).forEach(({ base }) =>
      base.forEach((point) => expect(near(point, 3)).toBe(false)),
    );
    SCRUB_CLEAR.filter((s) => !scrub.has(s)).forEach(({ tile }) =>
      expect(near(tile, 1)).toBe(false),
    );
    POLES.filter((p) => !poles.has(p)).forEach((pole) =>
      expect(near(pole, 1)).toBe(false),
    );
  });

  it("comes near no wildlife", () => {
    HABITATS.forEach(({ centre, radius }) =>
      expect(near(centre, radius + 3)).toBe(false),
    );
  });

  it("knows what stands in front of the city", () => {
    const { inFront } = clearingFor(AWS_GROUND);
    expect(inFront({ col: 141, row: 0 })).toBe(true);
    expect(inFront({ col: 100, row: 37 })).toBe(true);
    expect(inFront({ col: 60, row: 20 })).toBe(false);
    expect(inFront({ col: 100, row: -10 })).toBe(false);
  });
});
