import "@/components/useTowns";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CityMap } from "@/components/CityMap";
import type { CameraControls } from "@/components/useCamera";
import { depthKey } from "@/lib/iso";
import { awsDrawing, type Boxes } from "./drawing";
import { AWS_SPAWN } from "./place";
import { aws } from "./town";

// Every picture in the same place: only which ones are drawn matters here.
const boxes: Boxes = new Proxy({} as Boxes, {
  get: () => ({ minX: -64, minY: -60, maxX: 64, maxY: 64 }),
});
const { Ground, ...drawn } = awsDrawing(boxes);
const drawing = { ...drawn, Ground: () => <Ground />, Front: () => null };

const controls: CameraControls = {
  ref: () => {},
  camera: { x: 0, y: 0, zoom: 1 },
  viewport: null,
  flying: false,
  travelling: false,
  handlers: {} as CameraControls["handlers"],
  flyTo: () => {},
  flyToAt: () => {},
  fitAll: () => {},
  travelTo: () => {},
  zoomBy: () => {},
};
const draw = (tile = AWS_SPAWN, onSelect = vi.fn()) => ({
  onSelect,
  ...render(
    <CityMap
      controls={controls}
      town={aws}
      drawing={drawing}
      selectedId={null}
      onSelect={onSelect}
      walker={{
        ref: () => {},
        tile,
        facing: "se",
        walking: false,
        stance: () => ({ at: tile, facing: "se", walking: false }),
      }}
    />,
  ),
});

describe("the new city", () => {
  it("knows its services as buildings", () => {
    expect(aws.buildings).toHaveLength(282);
    const s3 = aws.byId("aws/s3")!;
    expect(s3.title).toBe("S3");
    expect(s3.group.title).toBe("Storage");
    expect(aws.on(s3.tile)).toBe(s3);
    const depths = aws.buildings.map(({ tile, footprint }) =>
      depthKey(tile, footprint),
    );
    expect(depths).toEqual([...depths].sort((a, b) => a - b));
  });

  it("tours one quarter, and round again", () => {
    const { previous } = aws.around("aws/artifact");
    expect(previous.title).toBe("WAF");
    expect(aws.around(previous.id).next.id).toBe("aws/artifact");
  });

  it("draws one picture for each service, behind a named button", () => {
    const { container } = draw();
    const buttons = container.querySelectorAll("[data-building]");
    expect(buttons).toHaveLength(282);
    buttons.forEach((button) => {
      expect(button).toHaveAccessibleName();
      expect(button.querySelectorAll("image")).toHaveLength(1);
    });
    expect(
      container.querySelectorAll('[data-building="aws/s3"] image')[0],
    ).toHaveAttribute("href", expect.stringMatching(/^\/towns\/aws\/shape-/));
  });

  it("paints a closed service grey", () => {
    const { container } = draw();
    expect(
      container.querySelector('[data-building="aws/cloud9"] image'),
    ).toHaveAttribute("href", expect.stringMatching(/-closed\.svg$/));
  });

  it("has cars of its own, beside the first city's", () => {
    const { container } = draw();
    expect(container.querySelectorAll(".city-car")).toHaveLength(34);
    expect(container.querySelectorAll('[data-car^="cloud-"]')).toHaveLength(16);
  });

  it("stays small enough to pan", () => {
    const { container } = draw();
    // The desert and the cars are the first city's, and counted there.
    const count = (query: string) => container.querySelectorAll(query).length;
    const shared = count("g.desert, g.desert *, .city-car, .city-car *");
    expect(count(".city-map *") - shared).toBeLessThanOrEqual(2_500);
  });

  it("walks the robot in front of the fountain, and behind it", () => {
    const order = (tile: typeof AWS_SPAWN) => {
      const { container, unmount } = draw(tile);
      const fountain = container.querySelector(
        '[href$="central-fountain.svg"]',
      )!;
      const robot = container.querySelector(".city-avatar")!;
      const after =
        fountain.compareDocumentPosition(robot) &
        Node.DOCUMENT_POSITION_FOLLOWING;
      unmount();
      return after ? "in front" : "behind";
    };
    expect(order(AWS_SPAWN)).toBe("in front");
    expect(order({ col: 105, row: 15 })).toBe("in front");
    expect(order({ col: 105, row: 12 })).toBe("behind");
    expect(order({ col: 106, row: 12 })).toBe("behind");
    // On the roads past the park, where the two share the screen.
    for (let i = 0; i < 4; i++) {
      expect(order({ col: 106 + i, row: 16 })).toBe("in front");
      expect(order({ col: 102 + i, row: 11 })).toBe("behind");
    }
  });

  it("opens a service from its roof", () => {
    const { container, onSelect } = draw();
    const s3 = screen.getByRole("button", { name: "S3" });
    s3.querySelector<SVGPathElement>(".building-hit")!.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    expect(onSelect).toHaveBeenCalledWith("aws/s3");
    expect(container.querySelector("image")).toHaveAttribute(
      "pointer-events",
      "none",
    );
  });
});
