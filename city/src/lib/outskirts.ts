import { CITY_SIZE, ROW_LANES, ROW_LANE_AT } from "@/data/cityGrid";
import { recorder } from "@/art/record";
import { toScreen, type ScreenPoint, type TilePoint } from "./iso";
import { tileKey } from "./roads";

// The desert round the city: one highway that comes in from the north-west,
// runs through town as one of its streets and leaves to the south-east, and
// mesas, buttes and mountain ranges standing out in the sand. Pure data: art/town/Outskirts.tsx draws it. None of it is walkable.

// The city street the highway becomes: the two-lane road along the Town
// Square's north-east side.
const HIGHWAY_LANE = 3;
export const HIGHWAY_ROW = ROW_LANE_AT[HIGHWAY_LANE];
export const HIGHWAY_WIDTH = ROW_LANES[HIGHWAY_LANE];
// How far it runs past the ring avenue before it is lost from view.
export const HIGHWAY_REACH = 400;

export interface Stretch {
  readonly from: number;
  readonly to: number;
}
// The highway's two stretches, in columns: into town and out of it.
export const HIGHWAY: readonly Stretch[] = [
  { from: -HIGHWAY_REACH, to: 0 },
  { from: CITY_SIZE.cols, to: CITY_SIZE.cols + HIGHWAY_REACH },
];

// Where the highway meets the ring avenue, so its sidewalk opens there.
export const EXITS: ReadonlySet<string> = new Set(
  Array.from({ length: HIGHWAY_WIDTH }, (_, i) => [
    { col: -1, row: HIGHWAY_ROW + i },
    { col: CITY_SIZE.cols, row: HIGHWAY_ROW + i },
  ])
    .flat()
    .map(tileKey),
);
// A deterministic random stream, so the desert is the same on every load.
export const randomFrom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type LandformKind = "mesa" | "butte" | "peak";

export interface Landform {
  readonly kind: LandformKind;
  // Its outline on the ground, in tiles, anticlockwise on screen.
  readonly base: readonly TilePoint[];
  readonly centre: TilePoint;
  // Height in tiles.
  readonly height: number;
  // Whether it stands nearer the viewer than the city, and so is drawn over
  // it.
  readonly front: boolean;
}

// How far from the city a tile is, in tiles, outside its edges (0 inside).
const outside = ({ col, row }: TilePoint) =>
  Math.max(0, -col, col - CITY_SIZE.cols, -row, row - CITY_SIZE.rows);

// How far a point is from the highway, across it. Inside the city's columns
// the highway is a city street, and the desert never comes near it.
const highwayGap = ({ col, row }: TilePoint) =>
  col > 0 && col < CITY_SIZE.cols
    ? Infinity
    : Math.max(HIGHWAY_ROW - row, row - (HIGHWAY_ROW + HIGHWAY_WIDTH), 0);
const offHighway = (tile: TilePoint, gap: number) => highwayGap(tile) >= gap;

// A landform's whole outline is clear of the city and of the highway.
const standsClear = (base: readonly TilePoint[]) =>
  base.every((p) => outside(p) >= 6 && offHighway(p, 3));

const blob = (
  random: () => number,
  centre: TilePoint,
  radius: number,
  points: number,
  stretch: number,
): TilePoint[] => {
  const turn = random() * Math.PI;
  return Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const r = radius * (0.8 + random() * 0.35);
    const x = Math.cos(a) * r * stretch;
    const y = Math.sin(a) * r;
    return {
      col: centre.col + x * Math.cos(turn) - y * Math.sin(turn),
      row: centre.row + x * Math.sin(turn) + y * Math.cos(turn),
    };
  });
};

const reach = (f: Landform) =>
  Math.max(
    ...f.base.map((b) =>
      Math.hypot(b.col - f.centre.col, b.row - f.centre.row),
    ),
  );

// Formations round the city: mountain ranges strung along the far horizon
// behind it, mesas and buttes standing in the sand nearer in, and nothing
// tall in front of the city, so it is never hidden.
export const LANDFORMS: readonly Landform[] = (() => {
  const random = randomFrom(66);
  const placed: Landform[] = [];
  const W = CITY_SIZE.cols;
  const H = CITY_SIZE.rows;
  const isFront = ({ col, row }: TilePoint) =>
    col + row > W + H - 6 && col > -8 && row > -8;
  const clear = (c: TilePoint, r: number) =>
    placed.every(
      (p) =>
        p.kind === "peak" ||
        Math.hypot(p.centre.col - c.col, p.centre.row - c.row) >
          r + reach(p) + 1.5,
    );

  // Ranges: chains of overlapping peaks on the far side of the city.
  for (let n = 0; n < 14; n++) {
    const along = random();
    // Behind the city, from the left of the screen over the top to the
    // right, 26 to 48 tiles out.
    const out = 26 + random() * 22;
    const angle = Math.PI * (0.7 + along * 1.1);
    let at = {
      col: W / 2 + Math.cos(angle) * (W / 2 + out),
      row: H / 2 + Math.sin(angle) * (H / 2 + out),
    };
    const heading = angle + Math.PI / 2 + (random() - 0.5) * 0.6;
    const count = 3 + Math.floor(random() * 4);
    for (let i = 0; i < count; i++) {
      const radius = 3.5 + random() * 3.5;
      const base = blob(random, at, radius, 7, 1);
      if (standsClear(base) && !isFront(at) && outside(at) >= 24) {
        placed.push({
          kind: "peak",
          base,
          centre: at,
          height: 6 + random() * 7,
          front: false,
        });
      }
      const step = radius * (1 + random() * 0.4);
      at = {
        col: at.col + Math.cos(heading) * step,
        row: at.row + Math.sin(heading) * step,
      };
    }
  }

  // Mesas and buttes, scattered from near the ring avenue outwards.
  const span = 60;
  const ranges = placed.length;
  for (let tries = 0; tries < 6000 && placed.length < ranges + 60; tries++) {
    const centre = {
      col: -span + random() * (W + span * 2),
      row: -span + random() * (H + span * 2),
    };
    const away = outside(centre);
    if (away < 8) continue;
    const front = isFront(centre);
    const kind: LandformKind = away < 14 || random() < 0.45 ? "butte" : "mesa";
    const radius = kind === "butte" ? 1 + random() * 1.6 : 2.5 + random() * 4;
    if (!clear(centre, radius)) continue;
    const height = front
      ? 0.8 + random() * 1
      : kind === "butte"
        ? 2.5 + random() * 3.5
        : 2 + random() * 2.5;
    const base = blob(
      random,
      centre,
      radius,
      kind === "mesa" ? 9 : 7,
      kind === "mesa" ? 1.5 : 1,
    );
    if (!standsClear(base)) continue;
    placed.push({
      kind,
      base,
      centre,
      height,
      front,
    });
  }
  return placed.sort(
    (a, b) => a.centre.col + a.centre.row - (b.centre.col + b.centre.row),
  );
})();

export interface Scrub {
  readonly tile: TilePoint;
  readonly kind: "shrub" | "rock";
  readonly size: number;
}

const snap = (n: number, steps: number) => Math.round(n * steps) / steps;

// Sagebrush and stones strewn over the sand, thickest near town.
export const SCRUB: readonly Scrub[] = (() => {
  const random = randomFrom(1966);
  const out: Scrub[] = [];
  const span = 50;
  for (let tries = 0; tries < 9000 && out.length < 500; tries++) {
    const tile = {
      col: -span + random() * (CITY_SIZE.cols + span * 2),
      row: -span + random() * (CITY_SIZE.rows + span * 2),
    };
    const away = outside(tile);
    if (away < 0.8 || !offHighway(tile, 0.6)) continue;
    if (random() > 1.3 - away / 45) continue;
    const inRock = LANDFORMS.some(
      (f) =>
        Math.hypot(f.centre.col - tile.col, f.centre.row - tile.row) <
        reach(f) + 0.5,
    );
    if (inRock) continue;
    // On a fine grid, in eight sizes: the 3D model packs shrubs that are
    // exactly alike into next to nothing.
    out.push({
      tile: { col: snap(tile.col, 32), row: snap(tile.row, 32) },
      kind: random() < 0.8 ? "shrub" : "rock",
      size: snap(0.6 + random() * 0.7, 10),
    });
  }
  return out.sort(
    (a, b) => a.tile.col + a.tile.row - (b.tile.col + b.tile.row),
  );
})();

// Telegraph poles beside the highway's north-west kerb, every five tiles
// for its first 60 tiles out of town on either side.
const POLE_REACH = 60;
export const POLES: readonly TilePoint[] = Array.from(
  { length: (CITY_SIZE.cols + POLE_REACH * 2) / 5 + 1 },
  (_, i) => -POLE_REACH + i * 5,
)
  .filter((col) => col <= -5 || col >= CITY_SIZE.cols + 2)
  .map((col) => ({ col: col + 0.5, row: HIGHWAY_ROW - 0.45 }));

// The welcome sign's board, by the highway as it comes in from the
// north-west: its front's near-left foot, and its size in tiles.
export const WELCOME = {
  col: -8.3,
  row: HIGHWAY_ROW - 1.52,
  z: 0.9,
  width: 3,
  depth: 0.1,
  height: 1.1,
} as const;

// A point in the air above a tile: the screen point of (col, row) lifted by
// `z` tiles.
export const lift = (tile: TilePoint, z: number): ScreenPoint => {
  const { x, y } = toScreen(tile);
  const at = { x, y: y - z * 32 };
  return recorder ? recorder.point(at, { u: tile.col, v: tile.row, z }) : at;
};
