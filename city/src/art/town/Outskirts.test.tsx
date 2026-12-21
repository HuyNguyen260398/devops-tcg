import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LANDFORMS, POLES, SCRUB } from "@/lib/outskirts";
import { DesertBehind, DesertInFront } from "./Outskirts";

const both = () =>
  render(
    <svg>
      <DesertBehind />
      <DesertInFront />
    </svg>,
  ).container;

describe("the desert art", () => {
  it("lays the highway with a double yellow centre line", () => {
    const { container } = render(
      <svg>
        <DesertBehind />
      </svg>,
    );
    expect(container.querySelector(".highway .road-paving")).not.toBeNull();
    const centre = container
      .querySelector(".highway-centre")
      ?.getAttribute("d");
    // Two lines, each in two stretches: into town and out of it.
    expect(centre?.split("M")).toHaveLength(5);
  });

  it("welcomes the traveller coming in from the north-west", () => {
    const { container } = render(
      <svg>
        <DesertBehind />
      </svg>,
    );
    expect(container.querySelector(".welcome-sign")?.textContent).toBe(
      "WELCOME TODevOps City",
    );
  });

  it("draws every landform, scrub and pole once across the two passes", () => {
    const container = both();
    expect(container.querySelectorAll(".landform")).toHaveLength(
      LANDFORMS.length,
    );
    expect(container.querySelectorAll(".shrub, .desert-rock")).toHaveLength(
      SCRUB.length,
    );
    expect(container.querySelectorAll(".telegraph-pole")).toHaveLength(
      POLES.length,
    );
  });

  it("colours the rock with theme tokens only", () => {
    const fills = [
      ...both().querySelectorAll<SVGElement>(".landform .art-face"),
    ].map((shape) => shape.style.getPropertyValue("--fill"));
    expect(fills.length).toBeGreaterThan(0);
    for (const fill of fills) expect(fill).toMatch(/^var\(--/);
  });

  it("is scenery: hidden from assistive technology and never takes a click", () => {
    for (const layer of both().querySelectorAll("g.desert")) {
      expect(layer.getAttribute("aria-hidden")).toBe("true");
    }
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toMatch(/\.desert\s*\{\s*pointer-events:\s*none;/);
    expect(css).toMatch(/\.city-map\s*\{\s*background:\s*var\(--sand\);/);
  });
});
