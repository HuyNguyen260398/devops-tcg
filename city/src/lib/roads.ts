import { placements, type Placement } from "@/data/placements";
import {
  AVENUES,
  COL_BANDS,
  ROW_BANDS,
  TOWN_SQUARE,
  type Band,
  type TileRect,
} from "@/data/roads";
import { CITY_SIZE, RING } from "@/data/cityGrid";
import type { TilePoint } from "./iso";

// The walkable city: every road tile, what kind of road it is, and the
// shortest route between two of them. Pure and synchronous: the world is
// 32x26 tiles, so a breadth-first search takes well under a millisecond.

export type RoadKind = "avenue" | "square" | "street";

export interface RoadTile extends TilePoint {
  readonly kind: RoadKind;
}

export const tileKey = ({ col, row }: TilePoint): string => `${col},${row}`;

const tilesOf = (rect: TileRect): TilePoint[] =>
  Array.from({ length: rect.cols * rect.rows }, (_, i) => ({
    col: rect.col + (i % rect.cols),
    row: rect.row + Math.floor(i / rect.cols),
  }));

const STEPS: readonly TilePoint[] = [
  { col: 1, row: 0 },
  { col: -1, row: 0 },
  { col: 0, row: 1 },
  { col: 0, row: -1 },
];

const step = (tile: TilePoint, by: TilePoint): TilePoint => ({
  col: tile.col + by.col,
  row: tile.row + by.row,
});

// Inside the ring, a tile is a street when it lies in a lane band.
const inBand = (n: number, band: Band) =>
  n >= band.from && n < band.from + band.width;
const isLane = ({ col, row }: TilePoint) =>
  COL_BANDS.some((b) => inBand(col, b)) ||
  ROW_BANDS.some((b) => inBand(row, b));

export const buildRoads = (): ReadonlyMap<string, RoadTile> => {
  const roads = new Map<string, RoadTile>();
  const put = (tile: RoadTile) => {
    if (!roads.has(tileKey(tile))) roads.set(tileKey(tile), tile);
  };

  for (const avenue of AVENUES) {
    for (const tile of tilesOf(avenue)) put({ ...tile, kind: "avenue" });
  }
  for (const tile of tilesOf(TOWN_SQUARE)) put({ ...tile, kind: "square" });
  const inner: TileRect = {
    col: RING,
    row: RING,
    cols: CITY_SIZE.cols - RING * 2,
    rows: CITY_SIZE.rows - RING * 2,
  };
  for (const tile of tilesOf(inner)) {
    if (isLane(tile)) put({ ...tile, kind: "street" });
  }

  return roads;
};

export const ROADS = buildRoads();

export const isRoad = (tile: TilePoint): boolean => ROADS.has(tileKey(tile));

export const neighbours = (tile: TilePoint): TilePoint[] =>
  STEPS.map((by) => step(tile, by)).filter(isRoad);

// A building's door: the first road tile among the tiles that face its
// plot's front, then its sides, then its back. Plots are 2x2, so (col+1,
// row+2) is the road under its front-left edge and (col+2, row+1) the road
// under its front-right. In a block the back or a side may be the only edge
// on a road.
export const doorOf = (placement: Placement): TilePoint | undefined => {
  const { col, row } = placement.tile;
  const { cols, rows } = placement.footprint;
  const frontLeft = [
    { col: col + cols - 1, row: row + rows },
    { col, row: row + rows },
  ];
  const frontRight = [
    { col: col + cols, row: row + rows - 1 },
    { col: col + cols, row },
  ];
  const back = [
    { col, row: row - 1 },
    { col: col - 1, row },
  ];
  const candidates =
    placement.facing === "right"
      ? [...frontRight, ...frontLeft, ...back]
      : [...frontLeft, ...frontRight, ...back];
  return candidates.find(isRoad);
};

export const DOORS: ReadonlyMap<string, TilePoint> = new Map(
  placements.flatMap((placement) => {
    const door = doorOf(placement);
    return door ? [[placement.conceptId, door] as const] : [];
  }),
);

// Shortest route over the roads, both ends included; null when either end is
// off the roads or nothing joins them.
export const route = (from: TilePoint, to: TilePoint): TilePoint[] | null => {
  if (!isRoad(from) || !isRoad(to)) return null;
  const cameFrom = new Map<string, TilePoint | null>([[tileKey(from), null]]);
  const queue: TilePoint[] = [from];

  for (let head = 0; head < queue.length; head++) {
    const tile = queue[head];
    if (tile.col === to.col && tile.row === to.row) {
      const path: TilePoint[] = [];
      for (
        let at: TilePoint | null = tile;
        at;
        at = cameFrom.get(tileKey(at))!
      ) {
        path.unshift(at);
      }
      return path;
    }
    for (const next of neighbours(tile)) {
      if (!cameFrom.has(tileKey(next))) {
        cameFrom.set(tileKey(next), tile);
        queue.push(next);
      }
    }
  }
  return null;
};

// The buildings whose door is this tile, in placement order. Two neighbours
// can share a door.
export const buildingsAtDoor = (tile: TilePoint): string[] =>
  [...DOORS.entries()]
    .filter(([, door]) => door.col === tile.col && door.row === tile.row)
    .map(([id]) => id);
