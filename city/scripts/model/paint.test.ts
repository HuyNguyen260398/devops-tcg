import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createPaint } from "./paint";

const css = readFileSync("src/app/globals.css", "utf8");
const paintOf = createPaint(css);

const draw = (markup: string, selector = "[data-me]") => {
  const host = document.createElement("div");
  host.innerHTML = `<svg class="city-map">${markup}</svg>`;
  return host.querySelector(selector)!;
};

describe("a shape's paint, read from the city's stylesheet", () => {
  it("takes an art face's token without its shading", () => {
    const paint = paintOf(
      draw(
        `<path data-me class="art-face face-right" style="--fill:var(--quay-brick)"/>`,
      ),
    );
    expect(paint).toMatchObject({
      fill: [0xc0, 0x7a, 0x5c],
      token: "quay-brick",
      stroke: [0x3b, 0x2a, 0x18],
      strokeWidth: 2,
      hidden: false,
    });
  });

  it("follows the stylesheet for shapes that name no token", () => {
    expect(paintOf(draw(`<path data-me class="shrub"/>`))).toMatchObject({
      fill: [0xa9, 0xad, 0x6b],
      token: "shrub",
      strokeWidth: 1,
    });
    expect(paintOf(draw(`<path data-me class="road-paving"/>`)).fill).toEqual([
      0xb8, 0xab, 0x99,
    ]);
    const line = paintOf(draw(`<path data-me class="road-line"/>`));
    expect(line).toMatchObject({ fill: null, dash: [7, 7], strokeWidth: 1.5 });
  });

  it("lets the more specific rule win, wherever it is written", () => {
    const eye = draw(
      `<g class="desert"><g class="critter"><circle data-me class="critter-eye"/></g></g>`,
    );
    expect(paintOf(eye)).toMatchObject({
      fill: [0x3b, 0x2a, 0x18],
      stroke: null,
    });
    const belly = draw(
      `<g class="desert"><g class="critter coyote"><path data-me/></g></g>`,
    );
    expect(paintOf(belly).fill).toEqual([0xb5, 0x8a, 0x60]);
  });

  it("works out widths written as sums", () => {
    expect(
      paintOf(draw(`<path data-me class="art-line"/>`)).strokeWidth,
    ).toBeCloseTo(1.2);
  });

  it("knows what the stylesheet hides, and what rules for screens add", () => {
    const label = draw(`<g class="building-label"><rect data-me/></g>`);
    expect(paintOf(label).hidden).toBe(true);
    const detail = draw(`<g class="detail"><path data-me class="shrub"/></g>`);
    expect(paintOf(detail).hidden).toBe(false);
  });

  it("refuses a shape no rule paints, by name", () => {
    expect(() =>
      paintOf(draw(`<path data-me class="mystery-thing"/>`)),
    ).toThrow(/mystery-thing/);
  });
});
