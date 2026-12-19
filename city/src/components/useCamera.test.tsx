import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FOCUS_ZOOM, MAX_ZOOM, type Camera } from "@/lib/camera";
import type { Bounds } from "@/lib/iso";
import { useCamera, type CameraControls } from "./useCamera";

const world: Bounds = { minX: -800, minY: 0, maxX: 800, maxY: 900 };

let controls: CameraControls;
const onTarget = vi.fn();

function Harness() {
  controls = useCamera(world);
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
});
