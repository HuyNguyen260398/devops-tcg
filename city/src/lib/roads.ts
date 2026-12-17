import { districts, type District, type DistrictId } from "@/data/districts";
import { placements, type Placement } from "@/data/placements";
import {
  AVENUES,
  BRIDGES,
  LANE_EVERY,
  MAX_CONNECTOR,
  NOT_STREET,
  TOWN_SQUARE,
  WALLED,
  type TileRect,
} from "@/data/roads";
import type { TilePoint } from "./iso";

// The walkable city: every road tile, what kind of road it is, and the
// shortest route between two of them. Pure and synchronous: the world is
// 46x30 tiles, so a breadth-first search takes well under a millisecond.

export type RoadKind = "avenue" | "square" | "street" | "connector";

export interface RoadTile extends TilePoint {
  readonly kind: RoadKind;
  // The district whose street this is; absent for shared town roads.
  readonly district?: DistrictId;
}

export const tileKey = ({ col, row }: TilePoint): string => `${col},${row}`;

const inRect = ({ col, row }: TilePoint, rect: TileRect) =>
  col >= rect.col &&
  col < rect.col + rect.cols &&
  row >= rect.row &&
  row < rect.row + rect.rows;

const tilesOf = (rect: TileRect): TilePoint[] =>
  Array.from({ length: rect.cols * rect.rows }, (_, i) => ({
    col: rect.col + (i % rect.cols),
    row: rect.row + Math.floor(i / rect.cols),
  }));

const districtRect = (district: District): TileRect => ({
  ...district.origin,
  ...district.size,
});

const districtAt = (tile: TilePoint): District | undefined =>
  districts.find((district) => inRect(tile, districtRect(district)));

const local = (district: District, tile: TilePoint): TilePoint => ({
  col: tile.col - district.origin.col,
  row: tile.row - district.origin.row,
});

const isStreetTile = (district: District, tile: TilePoint): boolean => {
  const at = local(district, tile);
  if (at.col % LANE_EVERY !== 0 && at.row % LANE_EVERY !== 0) return false;
  const bridged = (BRIDGES[district.id] ?? []).some(
    ({ col, row }) => col === at.col && row === at.row,
  );
  if (bridged) return true;
  return !(NOT_STREET[district.id] ?? []).some((rect) => inRect(at, rect));
};

// Crossing a walled district's back edge (its wall or moat) is not allowed.
export const crossesWall = (from: TilePoint, to: TilePoint): boolean =>
  WALLED.some((id) => {
    const district = districts.find((candidate) => candidate.id === id)!;
    const rect = districtRect(district);
    const inside = (tile: TilePoint) => inRect(tile, rect);
    if (inside(from) === inside(to)) return false;
    const outer = inside(from) ? to : from;
    return outer.col < rect.col || outer.row < rect.row;
  });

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

export const buildRoads = (): ReadonlyMap<string, RoadTile> => {
  const roads = new Map<string, RoadTile>();
  const put = (tile: RoadTile) => {
    if (!roads.has(tileKey(tile))) roads.set(tileKey(tile), tile);
  };

  for (const district of districts) {
    for (const tile of tilesOf(districtRect(district))) {
      if (isStreetTile(district, tile)) {
        put({ ...tile, kind: "street", district: district.id });
      }
    }
  }
  for (const tile of tilesOf(TOWN_SQUARE)) put({ ...tile, kind: "square" });
  for (const avenue of AVENUES) {
    for (const tile of tilesOf(avenue)) {
      if (!districtAt(tile)) put({ ...tile, kind: "avenue" });
    }
  }

  // Where two lanes cross on a district's edge, the lane runs on across open
  // ground until it meets a road: one tile wide, like the lane itself.
  for (const district of districts) {
    for (const tile of tilesOf(districtRect(district))) {
      if (roads.get(tileKey(tile))?.kind !== "street") continue;
      const at = local(district, tile);
      if (at.col % LANE_EVERY !== 0 || at.row % LANE_EVERY !== 0) continue;
      for (const by of STEPS) {
        const path: TilePoint[] = [];
        let next = step(tile, by);
        if (districtAt(next) === district || crossesWall(tile, next)) continue;
        while (
          path.length < MAX_CONNECTOR &&
          !roads.has(tileKey(next)) &&
          !districtAt(next)
        ) {
          path.push(next);
          next = step(next, by);
        }
        const met = roads.get(tileKey(next));
        if (path.length > 0 && met && met.kind !== "street") {
          for (const connector of path)
            put({ ...connector, kind: "connector" });
        }
      }
    }
  }

  return roads;
};

export const ROADS = buildRoads();

export const isRoad = (tile: TilePoint): boolean => ROADS.has(tileKey(tile));

export const neighbours = (tile: TilePoint): TilePoint[] =>
  STEPS.map((by) => step(tile, by)).filter(
    (next) => isRoad(next) && !crossesWall(tile, next),
  );

// A building's door: the first road tile among the four tiles that face its
// plot's front, then its sides. Plots are 2x2, so (col+1, row+2) is the lane
// under its front-left edge and (col+2, row+1) the lane under its front-right.
export const doorOf = (placement: Placement): TilePoint | undefined => {
  const district = districts.find(({ id }) => id === placement.district)!;
  const { col, row } = {
    col: district.origin.col + placement.tile.col,
    row: district.origin.row + placement.tile.row,
  };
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
