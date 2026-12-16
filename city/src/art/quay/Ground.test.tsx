import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { districtById } from "@/data/districts";
import { placementsIn, PLOT_FOOTPRINT } from "@/data/placements";
import { colourViolations } from "../testing";
import { CANAL, QuayGround } from "./Ground";

const drawn = () =>
  render(
    <svg>
      <QuayGround district={districtById("quay")} />
    </svg>,
  ).container;

describe("quay ground", () => {
  it("draws one canal in theme colours", () => {
    const container = drawn();

    expect(container.querySelectorAll(".quay-water")).toHaveLength(1);
    expect(colourViolations(container)).toEqual([]);
  });

  it("keeps the canal, and the bridge across it, clear of every plot", () => {
    for (const { conceptId, tile } of placementsIn("quay")) {
      const rows = [tile.row, tile.row + PLOT_FOOTPRINT.rows];
      const clearOfCanal =
        rows[1] <= CANAL.v - 0.14 || rows[0] >= CANAL.v + CANAL.d + 0.14;

      expect(clearOfCanal, conceptId).toBe(true);
    }
  });
});
