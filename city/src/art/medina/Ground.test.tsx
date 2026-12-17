import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { districtById } from "@/data/districts";
import { PLOT_FOOTPRINT, placementsIn } from "@/data/placements";
import { colourViolations } from "../testing";
import { MedinaGround, SQUARE, WALL_D } from "./Ground";

describe("medina ground", () => {
  it("walls the medina and sets a fountain square in theme colours", () => {
    const { container } = render(
      <svg>
        <MedinaGround district={districtById("medina")} />
      </svg>,
    );

    expect(container.querySelectorAll(".medina-square")).toHaveLength(1);
    expect(container.querySelectorAll(".medina-water")).toHaveLength(1);
    expect(colourViolations(container)).toEqual([]);
  });

  it("keeps the wall and the square clear of every building", () => {
    for (const { conceptId, tile } of placementsIn("medina")) {
      const clearOfSquare =
        tile.col + PLOT_FOOTPRINT.cols <= SQUARE.u ||
        tile.col >= SQUARE.u + SQUARE.w ||
        tile.row + PLOT_FOOTPRINT.rows <= SQUARE.v ||
        tile.row >= SQUARE.v + SQUARE.d;

      expect(clearOfSquare, conceptId).toBe(true);
      expect(Math.min(tile.col, tile.row), conceptId).toBeGreaterThanOrEqual(
        WALL_D + 0.4,
      );
    }
  });
});
