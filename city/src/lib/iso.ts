import { recorder } from "@/art/record";

// Isometric projection for the city: a 2:1 diamond grid. Columns run down and
// to the right on screen, rows run down and to the left, so tile (0,0) is the
// top corner of the world and larger col+row sits nearer the viewer.

export interface TilePoint {
  readonly col: number;
  readonly row: number;
}

export interface Footprint {
  readonly cols: number;
  readonly rows: number;
}

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

export interface Bounds {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

export const TILE_W = 64;
export const TILE_H = 32;

export const toScreen = ({ col, row }: TilePoint): ScreenPoint => {
  const at = { x: ((col - row) * TILE_W) / 2, y: ((col + row) * TILE_H) / 2 };
  return recorder ? recorder.point(at, { u: col, v: row, z: 0 }) : at;
};

export const toTile = ({ x, y }: ScreenPoint): TilePoint => ({
  col: x / TILE_W + y / TILE_H,
  row: y / TILE_H - x / TILE_W,
});

// Painter's order. A footprint is drawn after everything behind its front
// (bottom) corner, so the key is the sum of that corner's coordinates; the
// column breaks ties so two buildings on one diagonal keep a stable order.
export const depthKey = (
  { col, row }: TilePoint,
  footprint: Footprint = { cols: 1, rows: 1 },
): number => (col + footprint.cols + row + footprint.rows) * 1000 + col;

// The four screen corners of a footprint's ground diamond, clockwise from
// the top.
export const footprintCorners = (
  { col, row }: TilePoint,
  { cols, rows }: Footprint,
): readonly [ScreenPoint, ScreenPoint, ScreenPoint, ScreenPoint] => [
  toScreen({ col, row }),
  toScreen({ col: col + cols, row }),
  toScreen({ col: col + cols, row: row + rows }),
  toScreen({ col, row: row + rows }),
];

export const worldBounds = (points: readonly ScreenPoint[]): Bounds => {
  if (points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }

  return points.reduce<Bounds>(
    (bounds, { x, y }) => ({
      minX: Math.min(bounds.minX, x),
      minY: Math.min(bounds.minY, y),
      maxX: Math.max(bounds.maxX, x),
      maxY: Math.max(bounds.maxY, y),
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  );
};

export const pointsAttr = (points: readonly ScreenPoint[]): string =>
  points.map(({ x, y }) => `${x},${y}`).join(" ");
