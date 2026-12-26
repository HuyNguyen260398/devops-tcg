import { describe, expect, it } from "vitest";
import {
  CLICK_SLOP,
  FAR_ZOOM,
  LABEL_ZOOM,
  FOCUS_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
  clampZoom,
  fit,
  focus,
  focusAt,
  minZoomFor,
  opening,
  isClick,
  panBy,
  transformAttr,
  zoomBand,
  zoomAt,
  type Camera,
} from "./camera";
import type { Bounds, ScreenPoint } from "./iso";

const world: Bounds = { minX: -800, minY: 0, maxX: 800, maxY: 900 };
const phone = { width: 320, height: 700 };
const desktop = { width: 1440, height: 900 };

const toScreen = ({ x, y, zoom }: Camera, p: ScreenPoint): ScreenPoint => ({
  x: p.x * zoom + x,
  y: p.y * zoom + y,
});

describe("zoom", () => {
  it("clamps at both ends", () => {
    expect(clampZoom(0.01)).toBe(MIN_ZOOM);
    expect(clampZoom(99)).toBe(MAX_ZOOM);
    expect(clampZoom(1.2)).toBe(1.2);
  });

  it("keeps the world point under the cursor where it was", () => {
    const camera: Camera = { x: 700, y: 120, zoom: 1 };
    const anchor = { x: 900, y: 400 };
    const under = {
      x: (anchor.x - camera.x) / camera.zoom,
      y: (anchor.y - camera.y) / camera.zoom,
    };

    const zoomed = zoomAt(camera, 1.6, anchor, world, desktop);
    const after = toScreen(zoomed, under);

    expect(zoomed.zoom).toBeCloseTo(1.6);
    expect(Math.abs(after.x - anchor.x)).toBeLessThan(0.5);
    expect(Math.abs(after.y - anchor.y)).toBeLessThan(0.5);
  });

  it("stops at the limits however hard it is pushed", () => {
    const camera: Camera = { x: 700, y: 120, zoom: 2 };

    expect(zoomAt(camera, 10, { x: 0, y: 0 }, world, desktop).zoom).toBe(
      MAX_ZOOM,
    );
    expect(zoomAt(camera, 0.001, { x: 0, y: 0 }, world, desktop).zoom).toBe(
      MIN_ZOOM,
    );
  });
});

describe("pan", () => {
  it("moves the world by the drag", () => {
    const camera: Camera = { x: 700, y: 100, zoom: 1 };

    expect(panBy(camera, -30, 20, world, desktop)).toEqual({
      x: 670,
      y: 120,
      zoom: 1,
    });
  });

  it("never pushes the world fully off screen", () => {
    const start: Camera = { x: 160, y: 100, zoom: 1 };

    for (const [dx, dy] of [
      [-1e6, 0],
      [1e6, 0],
      [0, -1e6],
      [0, 1e6],
    ]) {
      const moved = panBy(start, dx, dy, world, phone);
      const topLeft = toScreen(moved, { x: world.minX, y: world.minY });
      const bottomRight = toScreen(moved, { x: world.maxX, y: world.maxY });

      expect(bottomRight.x).toBeGreaterThan(0);
      expect(topLeft.x).toBeLessThan(phone.width);
      expect(bottomRight.y).toBeGreaterThan(0);
      expect(topLeft.y).toBeLessThan(phone.height);
    }
  });
});

describe("fit", () => {
  it.each([
    ["phone", phone],
    ["desktop", desktop],
  ])("contains the whole world on a %s", (_name, viewport) => {
    const camera = fit(world, viewport, 24);
    const topLeft = toScreen(camera, { x: world.minX, y: world.minY });
    const bottomRight = toScreen(camera, { x: world.maxX, y: world.maxY });

    expect(topLeft.x).toBeGreaterThanOrEqual(23.9);
    expect(topLeft.y).toBeGreaterThanOrEqual(23.9);
    expect(bottomRight.x).toBeLessThanOrEqual(viewport.width - 23.9);
    expect(bottomRight.y).toBeLessThanOrEqual(viewport.height - 23.9);
    expect((topLeft.x + bottomRight.x) / 2).toBeCloseTo(viewport.width / 2);
  });

  it("lets a phone zoom out to the whole world and no further", () => {
    const start = opening(world, phone);
    const far = zoomAt(start, 0.001, { x: 0, y: 0 }, world, phone).zoom;

    expect(far).toBe(fit(world, phone).zoom);
    expect(far).toBe(minZoomFor(world, phone));
    expect(far).toBeLessThan(MIN_ZOOM);
    expect(minZoomFor(world, desktop)).toBe(MIN_ZOOM);
  });

  it("opens nearer than that on a phone, on the same middle", () => {
    const camera = opening(world, phone);

    expect(camera.zoom).toBe(MIN_ZOOM);
    expect(toScreen(camera, { x: 0, y: 450 })).toEqual({ x: 160, y: 350 });
    expect(opening(world, desktop)).toEqual(fit(world, desktop));
  });

  it("survives an empty world", () => {
    expect(
      fit({ minX: 0, minY: 0, maxX: 0, maxY: 0 }, desktop).zoom,
    ).toBeLessThanOrEqual(MAX_ZOOM);
  });
});

describe("focus", () => {
  it("centres a point in the area a panel leaves visible", () => {
    const camera = focus(
      { x: 0, y: 0, zoom: 0.5 },
      { x: 200, y: 300 },
      desktop,
      { right: 440, bottom: 0 },
    );
    const at = toScreen(camera, { x: 200, y: 300 });

    expect(camera.zoom).toBe(FOCUS_ZOOM);
    expect(at.x).toBeCloseTo((desktop.width - 440) / 2);
    expect(at.y).toBeCloseTo(desktop.height / 2);
  });

  it("keeps a closer zoom the reader already chose", () => {
    expect(focus({ x: 0, y: 0, zoom: 2 }, { x: 0, y: 0 }, phone).zoom).toBe(2);
  });
});

describe("focusAt", () => {
  it("puts a world point on a chosen spot on screen", () => {
    const camera = focusAt(
      { x: 0, y: 0, zoom: 0.5 },
      { x: 200, y: 300 },
      desktop,
      { x: 720, y: 600 },
    );
    const at = toScreen(camera, { x: 200, y: 300 });

    expect(camera.zoom).toBe(FOCUS_ZOOM);
    expect(at.x).toBeCloseTo(720);
    expect(at.y).toBeCloseTo(600);
  });

  it("keeps a closer zoom the reader already chose", () => {
    const camera = focusAt({ x: 0, y: 0, zoom: 2 }, { x: 10, y: 10 }, phone, {
      x: 160,
      y: 500,
    });

    expect(camera.zoom).toBe(2);
    expect(toScreen(camera, { x: 10, y: 10 }).y).toBeCloseTo(500);
  });
});

describe("click or drag", () => {
  it("treats a small wobble as a click", () => {
    expect(isClick({ x: 10, y: 10 }, { x: 14, y: 13 })).toBe(true);
    expect(isClick({ x: 0, y: 0 }, { x: CLICK_SLOP, y: 0 })).toBe(true);
  });

  it("treats seven pixels as a drag", () => {
    expect(isClick({ x: 0, y: 0 }, { x: 7, y: 0 })).toBe(false);
  });
});

it("writes a compact SVG transform", () => {
  expect(transformAttr({ x: 10.126, y: -3, zoom: 0.333333 })).toBe(
    "translate(10.13 -3) scale(0.3333)",
  );
});

describe("zoom bands", () => {
  it.each([
    [MIN_ZOOM, "far"],
    [FAR_ZOOM - 0.01, "far"],
    [FAR_ZOOM, "mid"],
    [LABEL_ZOOM - 0.01, "mid"],
    [LABEL_ZOOM, "near"],
    [MAX_ZOOM, "near"],
  ] as const)("calls zoom %s %s", (zoom, band) => {
    expect(zoomBand(zoom)).toBe(band);
  });
});
