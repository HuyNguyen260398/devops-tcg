import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LOOK_IDS } from "@/lib/fleet";
import { FACINGS } from "@/lib/walk";
import { VehicleArt } from "./Vehicle";

const css = readFileSync("src/app/globals.css", "utf8");

describe.each(LOOK_IDS)("the %s", (look) => {
  // The kit throws when a shape leaves its frame, so drawing is a test too.
  it.each(FACINGS)("is drawn facing %s, in theme colours", (facing) => {
    const { container } = render(
      <svg>
        <VehicleArt look={look} facing={facing} />
      </svg>,
    );
    const shapes = [...container.querySelectorAll<SVGElement>(".art-face")];
    expect(shapes.length).toBeGreaterThan(10);
    expect(container.querySelectorAll("svg *").length).toBeLessThanOrEqual(45);
    for (const shape of shapes) {
      const token = /var\((--[\w-]+)\)/.exec(
        shape.style.getPropertyValue("--fill"),
      )?.[1];
      expect(css).toContain(`${token}: #`);
    }
  });

  it("shows white lamps ahead and red ones behind", () => {
    const fills = (facing: "se" | "nw") =>
      render(
        <svg>
          <VehicleArt look={look} facing={facing} />
        </svg>,
      ).container.innerHTML;
    expect(fills("se")).toContain("--lamp-glow");
    expect(fills("se")).not.toContain("--car-tail");
    expect(fills("nw")).toContain("--car-tail");
    expect(fills("nw")).not.toContain("--lamp-glow");
  });
});
