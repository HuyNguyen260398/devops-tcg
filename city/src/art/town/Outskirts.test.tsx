import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { clearingFor } from "@/lib/clearing";
import { LANDFORMS, POLES } from "@/lib/outskirts";
import { HABITATS, SCRUB_CLEAR, inFront } from "@/lib/wildlife";
import { AWS_GROUND } from "@/towns/aws/place";
import { scaled } from "./Wildlife";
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
    // Neighbouring plants share a path: a shrub is three ovals, a stone one.
    const ovals = (kind: string) =>
      [...container.querySelectorAll(kind)]
        .filter((el) => !el.closest(".habitat"))
        .flatMap((el) => el.getAttribute("d")!.match(/M/g)!).length;
    const count = (kind: string) =>
      SCRUB_CLEAR.filter((item) => item.kind === kind).length;
    expect(ovals(".shrub")).toBe(count("shrub") * 3);
    expect(ovals(".desert-rock")).toBe(count("rock"));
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

  it("draws each habitat once, in the pass it stands in", () => {
    const pass = (front: boolean) =>
      render(<svg>{front ? <DesertInFront /> : <DesertBehind />}</svg>)
        .container;
    for (const h of HABITATS) {
      expect(
        pass(inFront(h)).querySelectorAll(`[data-habitat="${h.kind}"]`),
      ).toHaveLength(1);
      expect(
        pass(!inFront(h)).querySelectorAll(`[data-habitat="${h.kind}"]`),
      ).toHaveLength(0);
    }
  });

  it("sorts habitats among the rocks, back to front", () => {
    for (const front of [false, true]) {
      const { container } = render(
        <svg>{front ? <DesertInFront /> : <DesertBehind />}</svg>,
      );
      const drawn = [
        ...container.querySelectorAll(".landform, [data-habitat]"),
      ].map((el) => el.getAttribute("data-habitat") ?? "rock");
      const expected = [
        ...LANDFORMS.filter((f) => f.front === front).map((f) => ({
          depth: f.centre.col + f.centre.row,
          key: "rock",
        })),
        ...HABITATS.filter((h) => inFront(h) === front).map((h) => ({
          depth: h.centre.col + h.centre.row,
          key: h.kind as string,
        })),
      ]
        .sort((a, b) => a.depth - b.depth)
        .map(({ key }) => key);
      expect(drawn).toEqual(expected);
    }
  });

  it("flies the hawks only while things move", () => {
    const hawks = (moving: boolean) =>
      render(
        <svg>
          <DesertBehind moving={moving} />
          <DesertInFront moving={moving} />
        </svg>,
      ).container.querySelectorAll("animateTransform").length;
    expect(hawks(true)).toBe(2);
    expect(hawks(false)).toBe(0);
  });

  // Any of these has Chromium paint the whole city again on every step of a
  // pan. The welcome sign's text is the one exception, and it is left out from
  // far away, where the most is on the screen.
  it("moves its pieces by plain translates only", () => {
    const { container } = render(
      <svg>
        <DesertBehind moving />
        <DesertInFront moving />
      </svg>,
    );
    const others = [...container.querySelectorAll("[transform]")]
      .filter((e) => !/^translate\([^)]*\)$/.test(e.getAttribute("transform")!))
      .map((e) => e.getAttribute("class"));

    expect(others).toEqual(["welcome-text"]);
    expect(container.querySelector("animateMotion")).toBeNull();
    for (const e of container.querySelectorAll("animateTransform"))
      expect(e).toHaveAttribute("type", "translate");
  });

  it("makes room for a second city, and splits round it", () => {
    const clearing = clearingFor(AWS_GROUND);
    const count = (node: JSX.Element, kind: string) =>
      render(<svg>{node}</svg>).container.querySelectorAll(kind).length;
    const passes = [
      <DesertBehind key="behind" clearing={clearing} />,
      <DesertInFront key="before" clearing={clearing} part="before" />,
      <DesertInFront key="after" clearing={clearing} part="after" />,
    ];
    const all = (kind: string) =>
      passes.reduce((sum, node) => sum + count(node, kind), 0);

    expect(all(".landform")).toBe(LANDFORMS.length - 7);
    expect(all(".telegraph-pole")).toBe(POLES.length - 6);
    expect(all("[data-habitat]")).toBe(HABITATS.length);
    // Both halves have something: the new city stands between them.
    expect(count(passes[1], ".landform")).toBeGreaterThan(0);
    expect(count(passes[2], ".landform")).toBeGreaterThan(0);
  });

  it("multiplies a drawing out, flipped or not", () => {
    expect(scaled("M1 -2H3V-4Q1 2 3 4Z", -2, 2)).toBe(
      "M-2 -4H-6V-8Q-2 4 -6 8Z",
    );
  });
});
