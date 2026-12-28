import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FOCUS_ZOOM,
  MAX_ZOOM,
  fit,
  minZoomFor,
  opening,
  type Camera,
} from "@/lib/camera";
import type { Bounds } from "@/lib/iso";
import { useCamera, type CameraControls } from "./useCamera";

const world: Bounds = { minX: -800, minY: 0, maxX: 800, maxY: 900 };

let controls: CameraControls;
const onTarget = vi.fn();

function Harness({ reach }: { reach?: Bounds }) {
  controls = useCamera(world, undefined, reach);
  const { ref, handlers, camera } = controls;

  return (
    <svg ref={ref} data-testid="map" tabIndex={0} {...handlers}>
      <g data-testid="world" data-camera={JSON.stringify(camera)}>
        <rect data-testid="target" onClick={onTarget} />
      </g>
    </svg>
  );
}

const current = (): Camera => {
  const camera = controls.camera;
  if (!camera) throw new Error("camera not measured");
  return camera;
};

const pointer = (
  type: "pointerDown" | "pointerMove" | "pointerUp",
  target: Element,
  x: number,
  y: number,
  pointerId = 1,
) =>
  fireEvent[type](target, {
    clientX: x,
    clientY: y,
    pointerId,
    pointerType: "touch",
    button: 0,
  });

beforeEach(() => {
  onTarget.mockClear();
  Object.assign(window, { innerWidth: 1024, innerHeight: 768 });
});

describe("useCamera", () => {
  it("fits the whole world once the map is measured", () => {
    render(<Harness />);

    expect(controls.viewport).toEqual({ width: 1024, height: 768 });
    expect(current().zoom).toBeLessThan(1);
  });

  it("pans with a drag and swallows the click that ends it", () => {
    render(<Harness />);
    const target = screen.getByTestId("target");
    const before = current();

    pointer("pointerDown", target, 100, 100);
    pointer("pointerMove", target, 110, 100);
    pointer("pointerMove", target, 140, 120);
    pointer("pointerUp", target, 140, 120);
    fireEvent.click(target);

    expect(current().x).toBeCloseTo(before.x + 40);
    expect(current().y).toBeCloseTo(before.y + 20);
    expect(onTarget).not.toHaveBeenCalled();
  });

  it("lets a tap through as a click", () => {
    render(<Harness />);
    const target = screen.getByTestId("target");
    const before = current();

    pointer("pointerDown", target, 100, 100);
    pointer("pointerMove", target, 103, 102);
    pointer("pointerUp", target, 103, 102);
    fireEvent.click(target);

    expect(current()).toEqual(before);
    expect(onTarget).toHaveBeenCalledTimes(1);
  });

  it("ignores a right-button press", () => {
    render(<Harness />);
    const map = screen.getByTestId("map");
    const before = current();

    fireEvent.pointerDown(map, { clientX: 0, clientY: 0, button: 2 });
    fireEvent.pointerMove(map, { clientX: 90, clientY: 90 });

    expect(current()).toEqual(before);
  });

  it("zooms with a two-finger pinch", () => {
    render(<Harness />);
    const map = screen.getByTestId("map");
    const before = current();

    pointer("pointerDown", map, 400, 400, 1);
    pointer("pointerDown", map, 500, 400, 2);
    pointer("pointerMove", map, 600, 400, 2);
    pointer("pointerUp", map, 600, 400, 2);
    pointer("pointerUp", map, 400, 400, 1);

    expect(current().zoom).toBeCloseTo(before.zoom * 2);
  });

  it("zooms with the wheel without scrolling the page", () => {
    render(<Harness />);
    const map = screen.getByTestId("map");
    const before = current();

    const event = new WheelEvent("wheel", {
      deltaY: -200,
      clientX: 512,
      clientY: 384,
      cancelable: true,
    });
    act(() => {
      map.dispatchEvent(event);
    });

    expect(event.defaultPrevented).toBe(true);
    expect(current().zoom).toBeGreaterThan(before.zoom);
  });

  it("answers the keyboard", () => {
    render(<Harness />);
    const map = screen.getByTestId("map");
    const start = current();

    fireEvent.keyDown(map, { key: "ArrowLeft" });
    expect(current().x).toBeCloseTo(start.x + 80);
    fireEvent.keyDown(map, { key: "ArrowUp" });
    expect(current().y).toBeCloseTo(start.y + 80);

    fireEvent.keyDown(map, { key: "+" });
    expect(current().zoom).toBeGreaterThan(start.zoom);
    expect(controls.flying).toBe(true);

    fireEvent.keyDown(map, { key: "-" });
    fireEvent.keyDown(map, { key: "-" });
    expect(current().zoom).toBeLessThan(start.zoom);

    fireEvent.keyDown(map, { key: "0" });
    expect(current()).toEqual(start);

    fireEvent.keyDown(map, { key: "ArrowRight" });
    fireEvent.keyDown(map, { key: "ArrowDown" });
    expect(current().x).toBeCloseTo(start.x - 80);
  });

  it("leaves other keys alone", () => {
    render(<Harness />);
    const map = screen.getByTestId("map");

    const event = new KeyboardEvent("keydown", {
      key: "a",
      bubbles: true,
      cancelable: true,
    });
    map.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  });

  it("flies to a building, clear of a panel", () => {
    render(<Harness />);

    act(() => controls.flyTo({ x: 100, y: 200 }, { right: 400, bottom: 0 }));

    const camera = current();
    expect(camera.zoom).toBe(FOCUS_ZOOM);
    expect(100 * camera.zoom + camera.x).toBeCloseTo((1024 - 400) / 2);
    expect(controls.flying).toBe(true);
  });

  it("flies a point to a chosen spot on screen", () => {
    render(<Harness />);

    act(() => controls.flyToAt({ x: 100, y: 200 }, { x: 300, y: 500 }));

    const camera = current();
    expect(100 * camera.zoom + camera.x).toBeCloseTo(300);
    expect(200 * camera.zoom + camera.y).toBeCloseTo(500);
    expect(controls.flying).toBe(true);
  });

  it("zooms by buttons up to the limit", () => {
    render(<Harness />);

    for (let i = 0; i < 20; i += 1) {
      act(() => controls.zoomBy(2));
    }

    expect(current().zoom).toBe(MAX_ZOOM);
  });

  it("stops gliding as soon as the reader grabs the map", () => {
    render(<Harness />);
    act(() => controls.fitAll());
    expect(controls.flying).toBe(true);

    pointer("pointerDown", screen.getByTestId("map"), 10, 10);

    expect(controls.flying).toBe(false);
  });

  it("refits nothing on resize but keeps the new viewport", () => {
    render(<Harness />);
    const before = current();

    Object.assign(window, { innerWidth: 400, innerHeight: 700 });
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });

    expect(controls.viewport).toEqual({ width: 400, height: 700 });
    expect(current()).toEqual(before);
  });

  describe("after a flick", () => {
    let frames: FrameRequestCallback[] = [];
    let now = 0;
    const pass = (ms: number) =>
      act(() => {
        now += ms;
        frames.splice(0).forEach((run) => run(now));
      });
    const flick = (target: Element, pointerType = "touch") => {
      const at = (x: number) => ({
        clientX: x,
        clientY: 100,
        pointerId: 1,
        pointerType,
        button: 0,
      });
      fireEvent.pointerDown(target, at(100));
      for (let i = 1; i <= 5; i += 1) {
        now += 16;
        fireEvent.pointerMove(target, at(100 + i * 16));
      }
      fireEvent.pointerUp(target, at(180));
      fireEvent.click(target);
    };

    beforeEach(() => {
      frames = [];
      now = 1000;
      vi.spyOn(performance, "now").mockImplementation(() => now);
      vi.spyOn(window, "requestAnimationFrame").mockImplementation((run) =>
        frames.push(run),
      );
    });
    afterEach(() => vi.restoreAllMocks());

    it("glides on the way the finger went, and stops", () => {
      render(<Harness />);
      const start = current();
      flick(screen.getByTestId("target"));
      expect(current().x).toBeCloseTo(start.x + 80);

      pass(16);
      const early = current().x;
      expect(early).toBeGreaterThan(start.x + 80);
      for (let i = 0; i < 120; i += 1) pass(16);
      expect(current().x).toBeGreaterThan(early + 50);
      expect(frames).toHaveLength(0);
    });

    it("is caught by a touch, which opens nothing", () => {
      render(<Harness />);
      const target = screen.getByTestId("target");
      flick(target);
      pass(16);
      const caught = current();

      pointer("pointerDown", target, 100, 100);
      pointer("pointerUp", target, 100, 100);
      fireEvent.click(target);
      pass(16);
      expect(current()).toEqual(caught);
      expect(onTarget).not.toHaveBeenCalled();

      pointer("pointerDown", target, 100, 100);
      pointer("pointerUp", target, 100, 100);
      fireEvent.click(target);
      expect(onTarget).toHaveBeenCalledTimes(1);
    });

    it("gives way to a flight", () => {
      render(<Harness />);
      flick(screen.getByTestId("target"));
      act(() => controls.fitAll());
      const fitted = current();
      pass(16);
      expect(current()).toEqual(fitted);
    });

    it("does not glide for a mouse, or for a reader who wants stillness", () => {
      render(<Harness />);
      flick(screen.getByTestId("target"), "mouse");
      expect(frames).toHaveLength(0);

      vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
      } as MediaQueryList);
      flick(screen.getByTestId("target"));
      expect(frames).toHaveLength(0);
    });
  });
});

describe("a camera whose map reaches past the city it fits", () => {
  const view = { width: 1024, height: 768 };
  const reach: Bounds = { minX: -800, minY: 0, maxX: 6000, maxY: 3600 };
  // The world point in the middle of the screen.
  const middle = () => ({
    x: (view.width / 2 - current().x) / current().zoom,
    y: (view.height / 2 - current().y) / current().zoom,
  });

  it("zooms out until all of it shows", () => {
    render(<Harness reach={reach} />);
    act(() => controls.zoomBy(0.001));
    expect(current().zoom).toBeCloseTo(minZoomFor(reach, view));
    expect(current().zoom).toBeLessThan(minZoomFor(world, view));
  });

  it("pans to what lies outside the city", () => {
    render(<Harness reach={reach} />);
    const map = screen.getByTestId("map");
    pointer("pointerDown", map, 1000, 700);
    for (let i = 0; i < 8; i += 1) {
      pointer("pointerMove", map, 1000 - i * 500, 700 - i * 200);
    }
    expect(middle().x).toBeGreaterThan(world.maxX + 1000);
  });

  it("still opens on the city, and shows the whole city on request", () => {
    render(<Harness reach={reach} />);
    expect(current()).toEqual(opening(world, view));
    act(() => controls.zoomBy(0.1));
    act(() => controls.fitAll());
    expect(current()).toEqual(fit(world, view));
  });

  it("travels to another city, until a finger takes the map", () => {
    render(<Harness reach={reach} />);
    const there: Bounds = { minX: 4000, minY: 2000, maxX: 6000, maxY: 3600 };
    act(() => controls.travelTo(there));
    expect(current()).toEqual(opening(there, view));
    expect(controls.flying).toBe(true);
    expect(controls.travelling).toBe(true);

    pointer("pointerDown", screen.getByTestId("map"), 10, 10);
    expect(controls.flying).toBe(false);
    expect(controls.travelling).toBe(false);
  });

  it("flies at its own pace again after a journey", () => {
    render(<Harness reach={reach} />);
    act(() => controls.travelTo(world));
    act(() => controls.zoomBy(1.2));
    expect(controls.flying).toBe(true);
    expect(controls.travelling).toBe(false);
  });
});
