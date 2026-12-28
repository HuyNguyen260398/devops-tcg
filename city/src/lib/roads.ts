import { placements } from "@/data/placements";
import {
  AVENUES,
  COL_BANDS,
  ROW_BANDS,
  TOWN_SQUARE,
  type Band,
  type TileRect,
} from "@/data/roads";
import { CITY_SIZE } from "@/data/cityGrid";
import type { Footprint, TilePoint } from "./iso";

// A walkable city: every road tile, what kind of road it is, and the
// shortest route between two of them. Pure and synchronous: a city is a few
// thousand tiles, so a breadth-first search takes well under a millisecond.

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

// What a city's roads are laid from, all in world tiles.
export interface RoadPlan {
  readonly ground: TileRect;
  readonly avenues: readonly TileRect[];
  // The middle of town. The lanes stop at its edge.
  readonly square: TileRect;
  // The tiles of the square that can be walked on.
  readonly plaza: readonly TilePoint[];
  readonly colBands: readonly Band[];
  readonly rowBands: readonly Band[];
}

export interface Plot {
  readonly id: string;
  readonly tile: TilePoint;
  readonly footprint: Footprint;
  readonly facing?: "left" | "right";
}

export interface RoadNetwork {
  readonly roads: ReadonlyMap<string, RoadTile>;
  // Each building's door, by its id.
  readonly doors: ReadonlyMap<string, TilePoint>;
  isRoad(tile: TilePoint): boolean;
  neighbours(tile: TilePoint): TilePoint[];
  // Shortest route over the roads, both ends included; null when either end
  // is off the roads or nothing joins them.
  route(from: TilePoint, to: TilePoint): TilePoint[] | null;
  // The buildings whose door is this tile, in the plots' order. Two
  // neighbours can share a door.
  buildingsAtDoor(tile: TilePoint): string[];
}

const inBand = (n: number, band: Band) =>
  n >= band.from && n < band.from + band.width;
const inRect = ({ col, row }: TilePoint, rect: TileRect) =>
  col >= rect.col &&
  col < rect.col + rect.cols &&
  row >= rect.row &&
  row < rect.row + rect.rows;

const pave = (plan: RoadPlan): ReadonlyMap<string, RoadTile> => {
  const roads = new Map<string, RoadTile>();
  const put = (tile: RoadTile) => {
    if (!roads.has(tileKey(tile))) roads.set(tileKey(tile), tile);
  };

  for (const avenue of plan.avenues) {
    for (const tile of tilesOf(avenue)) put({ ...tile, kind: "avenue" });
  }
  for (const tile of plan.plaza) put({ ...tile, kind: "square" });
  // Inside the ring, a tile is a street when it lies in a lane.
  for (const tile of tilesOf(plan.ground)) {
    const isLane =
      plan.colBands.some((band) => inBand(tile.col, band)) ||
      plan.rowBands.some((band) => inBand(tile.row, band));
    if (isLane && !inRect(tile, plan.square)) put({ ...tile, kind: "street" });
  }

  return roads;
};

// A building's door: the first road tile among the tiles that face its
// plot's front, then its sides, then its back. Plots are 2x2, so (col+1,
// row+2) is the road under its front-left edge and (col+2, row+1) the road
// under its front-right. In a block the back or a side may be the only edge
// on a road.
export const doorOf = (
  { tile: { col, row }, footprint: { cols, rows }, facing }: Omit<Plot, "id">,
  paved: RoadNetwork["isRoad"] = isRoad,
): TilePoint | undefined => {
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
    facing === "right"
      ? [...frontRight, ...frontLeft, ...back]
      : [...frontLeft, ...frontRight, ...back];
  return candidates.find(paved);
};

export const roadNetwork = (
  plan: RoadPlan,
  plots: readonly Plot[],
): RoadNetwork => {
  const roads = pave(plan);
  const isRoad = (tile: TilePoint) => roads.has(tileKey(tile));
  const neighbours = (tile: TilePoint) =>
    STEPS.map((by) => step(tile, by)).filter(isRoad);
  const doors: ReadonlyMap<string, TilePoint> = new Map(
    plots.flatMap((plot) => {
      const door = doorOf(plot, isRoad);
      return door ? [[plot.id, door] as const] : [];
    }),
  );

  const route = (from: TilePoint, to: TilePoint): TilePoint[] | null => {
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

  const buildingsAtDoor = (tile: TilePoint) =>
    [...doors]
      .filter(([, door]) => door.col === tile.col && door.row === tile.row)
      .map(([id]) => id);

  return { roads, doors, isRoad, neighbours, route, buildingsAtDoor };
};

export const DEVOPS_ROADS = roadNetwork(
  {
    ground: { col: 0, row: 0, ...CITY_SIZE },
    avenues: AVENUES,
    square: TOWN_SQUARE,
    plaza: tilesOf(TOWN_SQUARE),
    colBands: COL_BANDS,
    rowBands: ROW_BANDS,
  },
  placements.map(({ conceptId, tile, footprint, facing }) => ({
    id: conceptId,
    tile,
    footprint,
    facing,
  })),
);

export const {
  roads: ROADS,
  doors: DOORS,
  isRoad,
  neighbours,
  route,
  buildingsAtDoor,
} = DEVOPS_ROADS;
