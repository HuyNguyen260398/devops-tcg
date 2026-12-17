import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { districtById } from "@/data/districts";
import { PLOT_FOOTPRINT, placementsIn } from "@/data/placements";
import { colourViolations } from "../testing";
import { CastleGround, MOAT_W, SQUARE } from "./Ground";

describe("castle ground", () => {
  it("draws the moat and the square in theme colours", () => {
    const { container } = render(
      <svg>
        <CastleGround district={districtById("castle")} />
      </svg>,
    );

    expect(container.querySelectorAll(".castle-water")).toHaveLength(2);
    expect(container.querySelectorAll(".castle-square")).toHaveLength(1);
    expect(colourViolations(container)).toEqual([]);
  });

  it("keeps the moat and the square clear of every building", () => {
    for (const { conceptId, tile } of placementsIn("castle")) {
      const clearOfSquare =
        tile.col + PLOT_FOOTPRINT.cols <= SQUARE.u ||
        tile.row + PLOT_FOOTPRINT.rows <= SQUARE.v;

      expect(clearOfSquare, conceptId).toBe(true);
      expect(Math.min(tile.col, tile.row), conceptId).toBeGreaterThan(
        MOAT_W + 0.1,
      );
    }
  });
});
