import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { footprintCorners } from "@/lib/iso";
import { box } from "./kit";
import { Line, Shape, Solid } from "./KitShapes";

const ground = footprintCorners({ col: 0, row: 0 }, { cols: 2, rows: 2 });
const frame = { origin: ground[0], size: { cols: 2, rows: 2 } };

describe("art kit components", () => {
  it("draws a solid as three shaded faces in one token colour", () => {
    const { container } = render(
      <svg>
        <Solid
          faces={box(frame, { u: 0, v: 0, w: 1, d: 1, h: 1 })}
          fill="harbour-wall"
        />
      </svg>,
    );
    const faces = container.querySelectorAll("polygon");

    expect([...faces].map((face) => face.getAttribute("class"))).toEqual([
      "art-face face-left",
      "art-face face-right",
      "art-face face-top",
    ]);
    for (const face of faces) {
      expect(face.style.getPropertyValue("--fill")).toBe("var(--harbour-wall)");
      expect(face).not.toHaveAttribute("fill");
    }
  });

  it("lets a solid's top take its own colour", () => {
    const { container } = render(
      <svg>
        <Solid
          faces={box(frame, { u: 0, v: 0, w: 1, d: 1, h: 1 })}
          fill="harbour-wall"
          top="harbour-stone"
        />
      </svg>,
    );

    expect(
      container.querySelector(".face-top")?.getAttribute("style"),
    ).toContain("var(--harbour-stone)");
  });

  it("draws a shape from a path and keeps extra classes", () => {
    const { container } = render(
      <svg>
        <Shape d="M 0 0 L 1 1 Z" fill="harbour-trim" className="detail" />
        <Line d="M 0 0 L 1 1" className="detail" />
      </svg>,
    );

    expect(
      container.querySelector("path.art-face.face-flat.detail"),
    ).not.toBeNull();
    expect(container.querySelector("path.art-line.detail")).not.toBeNull();
  });
});
