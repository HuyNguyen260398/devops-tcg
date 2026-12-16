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

  it.each(Object.keys(BUILDING_ART))("colours %s from tokens only", (id) => {
    const building = worldBuildings.find(({ concept }) => concept.id === id);
    const entry = BUILDING_ART[id];
    if (!building || !entry) throw new Error(`${id} is not placed`);

    expect(colourViolations(draw(entry.Art as never, building))).toEqual([]);
  });
});
