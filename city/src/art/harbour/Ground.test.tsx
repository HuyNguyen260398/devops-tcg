import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { districtById } from "@/data/districts";
import { placementsIn } from "@/data/placements";
import { colourViolations } from "../testing";
import { BAY, HarbourGround } from "./Ground";

const drawn = () =>
  render(
    <svg>
      <HarbourGround district={districtById("harbour")} />
    </svg>,
  ).container;

describe("harbour ground", () => {
  it("draws the bay, its channel and the quay kerb in a handful of shapes", () => {
    const container = drawn();
    const feature = container.querySelector('[data-feature="harbour-bay"]');

    expect(feature?.querySelectorAll(".harbour-water")).toHaveLength(2);
    expect(feature?.querySelectorAll("*").length).toBeLessThan(12);
    expect(colourViolations(container)).toEqual([]);
  });

  it("keeps the ripples with the detail that far zoom hides", () => {
    expect(drawn().querySelectorAll(".detail .art-line")).toHaveLength(2);
  });

  it("floats the pod's boat in the bay and keeps every house ashore", () => {
    const inBay = (col: number, row: number) =>
      col >= BAY.u &&
      col < BAY.u + BAY.w &&
      row >= BAY.v &&
      row < BAY.v + BAY.d;

    for (const { conceptId, tile } of placementsIn("harbour")) {
      expect(inBay(tile.col, tile.row), conceptId).toBe(
        conceptId === "kubernetes-pod",
      );
    }
  });
});
