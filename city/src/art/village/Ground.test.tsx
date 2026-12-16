import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { districtById } from "@/data/districts";
import { placementsIn } from "@/data/placements";
import { colourViolations } from "../testing";
import { SQUARE, VillageGround } from "./Ground";

const drawn = () =>
  render(
    <svg>
      <VillageGround district={districtById("village")} />
    </svg>,
  ).container;

describe("village ground", () => {
  it("paves a market square and keeps the terraces as detail", () => {
    const container = drawn();

    expect(container.querySelectorAll(".village-square")).toHaveLength(1);
    expect(container.querySelectorAll(".detail .village-terrace")).toHaveLength(
      4,
    );
    expect(colourViolations(container)).toEqual([]);
  });

  it("puts the stall, and only the stall, on the market square", () => {
    const onSquare = (col: number, row: number) =>
      col >= SQUARE.u &&
      col < SQUARE.u + SQUARE.w &&
      row >= SQUARE.v &&
      row < SQUARE.v + SQUARE.d;

    for (const { conceptId, tile } of placementsIn("village")) {
      expect(onSquare(tile.col, tile.row), conceptId).toBe(
        conceptId === "aws-lambda",
      );
    }
  });
});
