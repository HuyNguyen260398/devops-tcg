import type { Bounds, ScreenPoint } from "./iso";

// The camera is the transform on the world group:
//   screen = world * zoom + (x, y)
// so x/y are where the world origin lands on screen, in CSS pixels.
export interface Camera {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

export interface Viewport {
  readonly width: number;
  readonly height: number;
}

// Room taken from the visible map on the right and at the bottom.
export interface Inset {
  readonly right: number;
  readonly bottom: number;
}

// As far out as the camera goes, unless the whole city needs it further
// (minZoomFor). A phone opens here: nearer than the whole city, but its
// buildings can be told apart.
export const MIN_ZOOM = 0.35;
export const MAX_ZOOM = 2.5;
// Below this zoom only district names show; building labels need room.
export const LABEL_ZOOM = 1.6;
// A building chosen from the map or a link is brought at least this close.
export const FOCUS_ZOOM = 1;
// A pointer that travels further than this between down and up was a drag.
export const CLICK_SLOP = 6;

// How much detail the art shows. Far out, windows, bollards and crates are
// noise at a few pixels each, so CSS hides everything marked .detail.
export const FAR_ZOOM = 0.6;
export type ZoomBand = "far" | "mid" | "near";
export const zoomBand = (zoom: number): ZoomBand =>
  zoom < FAR_ZOOM ? "far" : zoom < LABEL_ZOOM ? "mid" : "near";

export const NO_INSET: Inset = { right: 0, bottom: 0 };

export const clampZoom = (zoom: number, least = MIN_ZOOM): number =>
  Math.min(MAX_ZOOM, Math.max(least, zoom));

// Kept clear round the whole city.
const FIT_PADDING = 24;

// The zoom at which the whole world just fits inside the padding.
const fitZoom = (bounds: Bounds, viewport: Viewport, padding: number) =>
  Math.min(
    (viewport.width - padding * 2) / Math.max(1, bounds.maxX - bounds.minX),
    (viewport.height - padding * 2) / Math.max(1, bounds.maxY - bounds.minY),
  );

// A small screen may go further out, to where it shows the whole world.
export const minZoomFor = (bounds: Bounds, viewport: Viewport): number =>
  Math.min(MIN_ZOOM, Math.max(0.05, fitZoom(bounds, viewport, FIT_PADDING)));

// However far it is dragged, part of the world stays on screen: at least a
// quarter of the viewport (or 80px, whichever is smaller) on each axis.
export const clampPosition = (
  camera: Camera,
  bounds: Bounds,
  viewport: Viewport,
): Camera => {
  const keepX = Math.min(80, viewport.width / 4);
  const keepY = Math.min(80, viewport.height / 4);
  const { zoom } = camera;

  const x = Math.min(
    viewport.width - keepX - bounds.minX * zoom,
    Math.max(keepX - bounds.maxX * zoom, camera.x),
  );
  const y = Math.min(
    viewport.height - keepY - bounds.minY * zoom,
    Math.max(keepY - bounds.maxY * zoom, camera.y),
  );

  return { x, y, zoom };
};

export const panBy = (
  camera: Camera,
  dx: number,
  dy: number,
  bounds: Bounds,
  viewport: Viewport,
): Camera =>
  clampPosition(
    { ...camera, x: camera.x + dx, y: camera.y + dy },
    bounds,
    viewport,
  );

// Zoom by a factor, keeping the world point under `anchor` where it is.
export const zoomAt = (
  camera: Camera,
  factor: number,
  anchor: ScreenPoint,
  bounds: Bounds,
  viewport: Viewport,
): Camera => {
  const zoom = clampZoom(camera.zoom * factor, minZoomFor(bounds, viewport));
  const scale = zoom / camera.zoom;

  return clampPosition(
    {
      x: anchor.x - (anchor.x - camera.x) * scale,
      y: anchor.y - (anchor.y - camera.y) * scale,
      zoom,
    },
    bounds,
    viewport,
  );
};

// The whole world, centred, as large as fits inside the padding.
export const fit = (
  bounds: Bounds,
  viewport: Viewport,
  padding = FIT_PADDING,
): Camera =>
  centred(
    bounds,
    viewport,
    clampZoom(fitZoom(bounds, viewport, padding), minZoomFor(bounds, viewport)),
  );

// Where the city opens: all of it, or its middle on a screen too small to
// tell the buildings apart that far out.
export const opening = (bounds: Bounds, viewport: Viewport): Camera =>
  centred(bounds, viewport, Math.max(MIN_ZOOM, fit(bounds, viewport).zoom));

const centred = (bounds: Bounds, viewport: Viewport, zoom: number): Camera => ({
  x: viewport.width / 2 - ((bounds.minX + bounds.maxX) / 2) * zoom,
  y: viewport.height / 2 - ((bounds.minY + bounds.maxY) / 2) * zoom,
  zoom,
});

// Put a world point on a chosen spot on screen, coming in at least to
// FOCUS_ZOOM so its label shows.
export const focusAt = (
  camera: Camera,
  point: ScreenPoint,
  _viewport: Viewport,
  at: ScreenPoint,
): Camera => {
  const zoom = clampZoom(Math.max(camera.zoom, FOCUS_ZOOM));

  return { x: at.x - point.x * zoom, y: at.y - point.y * zoom, zoom };
};

// Centre a world point in the part of the viewport an inset leaves visible.
export const focus = (
  camera: Camera,
  point: ScreenPoint,
  viewport: Viewport,
  inset: Inset = NO_INSET,
): Camera =>
  focusAt(camera, point, viewport, {
    x: Math.max(0, viewport.width - inset.right) / 2,
    y: Math.max(0, viewport.height - inset.bottom) / 2,
  });

export const isClick = (down: ScreenPoint, up: ScreenPoint): boolean =>
  Math.hypot(up.x - down.x, up.y - down.y) <= CLICK_SLOP;

export const transformAttr = ({ x, y, zoom }: Camera): string =>
  `translate(${round(x)} ${round(y)}) scale(${round(zoom, 4)})`;

const round = (value: number, places = 2): number => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};
