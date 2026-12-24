import type { Point3 } from "@/art/kit";
import type { Camera, Viewport } from "@/lib/camera";
import { TILE_W, toTile } from "@/lib/iso";

// The 3D view of the city, matched to the 2D map, whose camera
// (lib/camera.ts) stays the only one. In the scene x runs along the columns,
// z along the rows and y up, one tile to a unit.

// The map's 2:1 diamonds are what a camera 30 degrees above the ground sees,
// if a tile of height is drawn this much shorter than a tile of ground.
export const Z_SCALE = 0.8165;

// Screen pixels to a scene unit at zoom 1.
const UNIT = TILE_W / Math.SQRT2;

type Triple = [x: number, y: number, z: number];

// From the ground towards the viewer, one unit long.
const REACH = Math.hypot(1, Z_SCALE, 1);
export const VIEW: Readonly<Triple> = [1 / REACH, Z_SCALE / REACH, 1 / REACH];

export const toWorld = ({ u, v, z }: Point3): Triple => [u, z * Z_SCALE, v];

export interface Pose {
  // The ground in the middle of the screen.
  readonly target: Triple;
  // Half the view's size, in scene units.
  readonly halfWidth: number;
  readonly halfHeight: number;
}

export const poseFor = (
  { x, y, zoom }: Camera,
  { width, height }: Viewport,
): Pose => {
  const { col, row } = toTile({
    x: (width / 2 - x) / zoom,
    y: (height / 2 - y) / zoom,
  });
  return {
    target: [col, 0, row],
    halfWidth: width / 2 / (UNIT * zoom),
    halfHeight: height / 2 / (UNIT * zoom),
  };
};

// The map glides with the CSS curve cubic-bezier(0.22, 0.61, 0.36, 1), and
// the scene has to glide with it.
const [X1, Y1, X2, Y2] = [0.22, 0.61, 0.36, 1];
const bezier = (a: number, b: number, s: number) =>
  3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3;

const ease = (t: number): number => {
  let [low, high] = [0, 1];
  for (let i = 0; i < 20; i += 1) {
    const middle = (low + high) / 2;
    if (bezier(X1, X2, middle) < t) low = middle;
    else high = middle;
  }
  return bezier(Y1, Y2, (low + high) / 2);
};

export const flightAt = (from: Camera, to: Camera, t: number): Camera => {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const k = ease(t);
  const between = (a: number, b: number) => a + (b - a) * k;
  return {
    x: between(from.x, to.x),
    y: between(from.y, to.y),
    zoom: between(from.zoom, to.zoom),
  };
};
