import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { colourViolations } from "../testing";
import { FACINGS, type Facing } from "@/lib/walk";
import { CourierRobot } from "./CourierRobot";

const draw = (facing: Facing) =>
  render(
    <svg>
      <CourierRobot facing={facing} />
    </svg>,
  ).container;

describe("courier robot", () => {
  describe.each(FACINGS)("facing %s", (facing) => {
    it("colours from tokens only", () => {
      expect(colourViolations(draw(facing))).toEqual([]);
    });

    it("stays within the drawn-building budget", () => {
      expect(draw(facing).querySelectorAll("svg *").length).toBeLessThanOrEqual(
        120,
      );
    });

    it("keeps its small parts in the detail far zoom hides", () => {
      expect(draw(facing).querySelector(".detail")).not.toBeNull();
    });

    it("says which way it faces", () => {
      expect(
        draw(facing)
          .querySelector(".courier-robot")
          ?.getAttribute("data-facing"),
      ).toBe(facing);
    });
  });

  it("shows its face only when turned towards the viewer", () => {
    // Eyes are the ink shapes on the head.
    const eyes = (facing: Facing) =>
      draw(facing).querySelectorAll('[style*="--ink"]').length;

    expect(eyes("se")).toBe(2);
    expect(eyes("sw")).toBe(2);
    expect(eyes("nw")).toBe(0);
    expect(eyes("ne")).toBe(0);
  });

  it("draws the parcel behind it going away and in front coming back", () => {
    const order = (facing: Facing) => {
      const bob = draw(facing).querySelector(".robot-bob");
      const children = [...(bob?.children ?? [])];
      return children.findIndex((el) => el.classList.contains("robot-parcel"));
    };

    expect(order("se")).toBe(0);
    expect(order("nw")).toBeGreaterThan(0);
  });
});
