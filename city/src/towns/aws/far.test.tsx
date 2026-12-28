import "@/components/useTowns";
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Skyline,
  awsBlocks,
  awsBounds,
  clearing,
  devopsBlocks,
  frontOf,
  loadAws,
} from "./far";

describe("which city is in front", () => {
  it("changes only once the other is clearly nearer", () => {
    expect(frontOf({ col: 57, row: 11 }, "devops")).toBe("devops");
    expect(frontOf({ col: 61, row: 11 }, "devops")).toBe("aws");
    expect(frontOf({ col: 57, row: 11 }, "aws")).toBe("aws");
    expect(frontOf({ col: 20, row: 11 }, "aws")).toBe("devops");
  });

  it("goes by the edge of each city, not its middle", () => {
    expect(frontOf({ col: 43, row: 31 }, "devops")).toBe("devops");
    expect(frontOf({ col: 73, row: -7 }, "aws")).toBe("aws");
  });
});

describe("a city seen from far away", () => {
  it("has a block for every building", () => {
    expect(awsBlocks).toHaveLength(282);
    expect(devopsBlocks).toHaveLength(99);
    [...awsBlocks, ...devopsBlocks].forEach(({ height, colour }) => {
      expect(height).toBeGreaterThan(0.3);
      expect(height).toBeLessThan(6);
      expect(colour).toMatch(/^(#|var\(--)/);
    });
  });

  it("is three shapes, however many blocks", () => {
    const { container } = render(
      <svg>
        <Skyline blocks={awsBlocks} />
      </svg>,
    );
    expect(container.querySelectorAll("path")).toHaveLength(3);
    expect(container.querySelector("g")).toHaveAttribute("aria-hidden", "true");
  });

  it("knows the new city's bounds and what makes way for it", () => {
    expect(awsBounds.minX).toBe((72 - 36) * 32);
    expect(awsBounds.maxX).toBe((140 + 8) * 32);
    expect(clearing.gone.size).toBeGreaterThan(40);
  });
});

describe("loading the new city", () => {
  afterEach(() => vi.unstubAllGlobals());
  const boxes = { "shape-0": { minX: 0, minY: 0, maxX: 1, maxY: 1 } };

  it("brings the city and its drawing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(boxes))),
    );
    const { town, drawing } = await loadAws();
    expect(town.id).toBe("aws");
    expect(town.buildings).toHaveLength(282);
    expect(drawing.Shell).toBeDefined();
  });

  it("fails when its pictures' places do not come", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 503 })),
    );
    await expect(loadAws()).rejects.toThrow("503");
  });
});
