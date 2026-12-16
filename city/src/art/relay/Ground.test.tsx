import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { districtById } from "@/data/districts";
import { PLOT_FOOTPRINT, placementsIn } from "@/data/placements";
import { colourViolations } from "../testing";
import { GARDEN, RelayGround, ROAD } from "./Ground";

describe("relay ground", () => {
  it("lays one road and one garden pool in theme colours", () => {
    const { container } = render(
      <svg>
        <RelayGround district={districtById("relay")} />
      </svg>,
    );

    expect(container.querySelectorAll(".relay-road")).toHaveLength(1);
    expect(container.querySelectorAll(".relay-water")).toHaveLength(1);
    expect(colourViolations(container)).toEqual([]);
  });

  it("keeps the road and the garden clear of every building", () => {
    const overlaps = (
      a: { u: number; v: number; w: number; d: number },
      col: number,
      row: number,
    ) =>
      col < a.u + a.w &&
      col + PLOT_FOOTPRINT.cols > a.u &&
      row < a.v + a.d &&
      row + PLOT_FOOTPRINT.rows > a.v;

    for (const { conceptId, tile } of placementsIn("relay")) {
      expect(overlaps(ROAD, tile.col, tile.row), conceptId).toBe(false);
      expect(overlaps(GARDEN, tile.col, tile.row), conceptId).toBe(false);
    }
  });
});
