import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlantedTree, Tree, type TreeSpecies } from "./Trees";

const SPECIES: readonly TreeSpecies[] = ["pine", "oak", "lollipop"];

const fills = (container: Element) =>
  [...container.querySelectorAll<SVGElement>(".art-face")].map((shape) =>
    shape.style.getPropertyValue("--fill"),
  );

describe("tree art", () => {
  it.each(SPECIES)(
    "draws a %s within the detail layer, with only theme tokens",
    (species) => {
      const { container } = render(
        <svg>
          <Tree u={10.5} v={10.5} r={0.36} species={species} />
        </svg>,
      );
      const detail = container.querySelector("g.detail");
      expect(detail).not.toBeNull();
      const shapes = detail!.querySelectorAll(".art-face");
      expect(shapes.length).toBeGreaterThanOrEqual(2);
      expect(shapes.length).toBeLessThanOrEqual(8);
      for (const fill of fills(container)) expect(fill).toMatch(/^var\(--/);
    },
  );

  it("draws the three species differently", () => {
    const drawn = SPECIES.map(
      (species) =>
        render(
          <svg>
            <Tree u={10.5} v={10.5} r={0.36} species={species} />
          </svg>,
        ).container.innerHTML,
    );
    expect(new Set(drawn).size).toBe(3);
  });

  it("plants the square tree in a timber planter", () => {
    const { container } = render(
      <svg>
        <PlantedTree u={10.5} v={10.5} r={0.38} />
      </svg>,
    );
    const planter = container.querySelectorAll<SVGElement>("polygon.art-face");
    expect(planter).toHaveLength(3);
    expect(planter[0].style.getPropertyValue("--fill")).toBe("var(--timber)");
    expect(planter[2].style.getPropertyValue("--fill")).toBe("var(--lawn)");
    expect(fills(container)).toContain("var(--leaf)");
  });

  it("never takes a click, so a building behind a tree can still be picked", () => {
    for (const tree of [
      <Tree key="t" u={10.5} v={10.5} r={0.36} species="pine" />,
      <PlantedTree key="p" u={10.5} v={10.5} r={0.38} />,
    ]) {
      const { container } = render(<svg>{tree}</svg>);
      expect(container.querySelector("g.city-tree")).not.toBeNull();
    }
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toMatch(/\.city-tree\s*\{\s*pointer-events:\s*none;/);
  });
});
