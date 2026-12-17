import type { TilePoint } from "./iso";

// How the courier robot moves: pure functions of a path and a clock, so the
// walker hook only has to ask where the robot is now.

// The four grid directions, named for where each points on screen.
export type Facing = "se" | "sw" | "nw" | "ne";

export const FACINGS: readonly Facing[] = ["se", "sw", "nw", "ne"];

// One tile step in each facing.
export const STEP: Readonly<Record<Facing, TilePoint>> = {
  se: { col: 1, row: 0 },
  sw: { col: 0, row: 1 },
  nw: { col: -1, row: 0 },
  ne: { col: 0, row: -1 },
};

// Tiles a second, sped up so that no trip lasts longer than MAX_TRIP
// seconds: a walk across the whole city should not keep a reader waiting.
export const SPEED = 4;
export const MAX_TRIP = 3;

export interface Walk {
  readonly path: readonly TilePoint[];
  // Distance walked by the time each point of the path is reached.
  readonly reached: readonly number[];
  readonly speed: number;
  readonly startedAt: number;
}

export interface Stance {
  readonly at: TilePoint;
  readonly facing: Facing;
  readonly done: boolean;
}

const gap = (a: TilePoint, b: TilePoint) =>
  Math.hypot(b.col - a.col, b.row - a.row);

export const tripSpeed = (length: number): number =>
  Math.max(SPEED, length / MAX_TRIP);

export const planWalk = (
  path: readonly TilePoint[],
  startedAt: number,
): Walk => {
  const reached = path.reduce<number[]>(
    (sums, point, i) => [
      ...sums,
      i === 0 ? 0 : sums[i - 1] + gap(path[i - 1], point),
    ],
    [],
  );
  return {
    path,
    reached,
    speed: tripSpeed(reached[reached.length - 1] ?? 0),
    startedAt,
  };
};

// The way a step from `a` to `b` faces, by its longer axis.
export const facingBetween = (a: TilePoint, b: TilePoint): Facing => {
  const dc = b.col - a.col;
  const dr = b.row - a.row;
  if (Math.abs(dc) >= Math.abs(dr)) return dc < 0 ? "nw" : "se";
  return dr < 0 ? "ne" : "sw";
};

export const stanceAt = (walk: Walk, now: number, facing: Facing): Stance => {
  const { path, reached, speed, startedAt } = walk;
  const last = path.length - 1;
  const travelled = (Math.max(0, now - startedAt) / 1000) * speed;

  if (last < 1 || travelled >= reached[last]) {
    const end = path[last] ?? { col: 0, row: 0 };
    const finalFacing =
      last >= 1 ? facingBetween(path[last - 1], path[last]) : facing;
    return { at: end, facing: finalFacing, done: true };
  }

  let i = 0;
  while (reached[i + 1] <= travelled) i += 1;
  const from = path[i];
  const to = path[i + 1];
  const t = (travelled - reached[i]) / (reached[i + 1] - reached[i]);
  return {
    at: {
      col: from.col + (to.col - from.col) * t,
      row: from.row + (to.row - from.row) * t,
    },
    facing: facingBetween(from, to),
    done: false,
  };
};

export const nearestTile = ({ col, row }: TilePoint): TilePoint => ({
  col: Math.round(col),
  row: Math.round(row),
});

export const sameTile = (a: TilePoint, b: TilePoint): boolean =>
  a.col === b.col && a.row === b.row;

// A new route found from the tile nearest the robot, joined to where the
// robot actually is. If the robot is already past that tile, heading for the
// route's next one, the route's first tile is dropped rather than walked
// back to.
export const joinRoute = (
  at: TilePoint,
  route: readonly TilePoint[],
): TilePoint[] => {
  const [first, second] = route;
  if (!first || sameTile(at, first)) return [...route];
  if (second) {
    const along =
      (at.col - first.col) * (second.col - first.col) +
      (at.row - first.row) * (second.row - first.row);
    const across =
      (at.col - first.col) * (second.row - first.row) -
      (at.row - first.row) * (second.col - first.col);
    if (along > 0 && Math.abs(across) < 1e-9) return [at, ...route.slice(1)];
  }
  return [at, ...route];
};
