import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { worldBuildings, type WorldBuilding } from "@/lib/world";
import { BUILDING_ART } from "./registry";
import { colourViolations } from "./testing";
import type { ArtProps } from "./types";

const draw = (Art: (props: ArtProps) => JSX.Element, building: WorldBuilding) =>
  render(
    <svg>
      <Art building={building} />
    </svg>,
  ).container;

describe("building art", () => {
  it("rejects a literal colour", () => {
    const Hex = () => (
      <>
        <polygon fill="#ff0000" />
        <path style={{ stroke: "rgb(0, 0, 0)" }} />
        <rect style={{ "--fill": "red" } as React.CSSProperties} />
        <circle fill="var(--harbour-wall)" stroke="none" />
      </>
    );

    expect(colourViolations(draw(Hex, worldBuildings[0]))).toEqual([
      "fill=#ff0000",
      "stroke: rgb(0, 0, 0)",
      "--fill: red",
    ]);
  });

  describe.each(Object.keys(BUILDING_ART))("%s", (id) => {
    const building = worldBuildings.find(({ concept }) => concept.id === id);
    const entry = BUILDING_ART[id];
    if (!building || !entry) throw new Error(`${id} is not placed`);
    const container = () => draw(entry.Art as never, building);

    it("colours from tokens only", () => {
      expect(colourViolations(container())).toEqual([]);
    });

    it("stays within the drawn-building budget", () => {
      expect(container().querySelectorAll("svg *").length).toBeLessThanOrEqual(
        120,
      );
    });

    it("keeps its small parts in the detail far zoom hides", () => {
      expect(container().querySelector(".detail")).not.toBeNull();
    });

    it("reports a top its label clears", () => {
      const ys = [...container().querySelectorAll("polygon")].flatMap(
        (polygon) =>
          (polygon.getAttribute("points") ?? "")
            .split(" ")
            .map((pair) => Number(pair.split(",")[1])),
      );
      const highest = building.ground[0].y - Math.min(...ys);

      expect(entry.top(building)).toBeGreaterThanOrEqual(highest - 1e-6);
    });
  });
});
