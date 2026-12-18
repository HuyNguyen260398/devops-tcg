import type { TilePoint } from "@/lib/iso";
import {
  CITY_SIZE,
  COL_LANES,
  COL_LANE_AT,
  ROW_LANES,
  ROW_LANE_AT,
  RING,
  SQUARE_CELLS,
  type TileRect,
} from "./cityGrid";

export type { TileRect } from "./cityGrid";

// The city's roads, in world tiles on the same grid as the buildings. Data
// only: lib/roads.ts turns it into the walkable grid, and roads.test.ts is the
// contract that every building can be reached from every other.

// The two-tile ring avenue round the city.
export const AVENUES: readonly TileRect[] = [
  { col: 0, row: 0, cols: CITY_SIZE.cols, rows: RING },
  { col: 0, row: CITY_SIZE.rows - RING, cols: CITY_SIZE.cols, rows: RING },
  { col: 0, row: RING, cols: RING, rows: CITY_SIZE.rows - RING * 2 },
  {
    col: CITY_SIZE.cols - RING,
    row: RING,
    cols: RING,
    rows: CITY_SIZE.rows - RING * 2,
  },
];

// The Town Square: the middle 3x3 cells and the lanes between them. The
// roads either side of those cells run round it.
const sq = SQUARE_CELLS;
const sqEnd = { col: sq.col + sq.cols, row: sq.row + sq.rows };
export const TOWN_SQUARE: TileRect = {
  col: COL_LANE_AT[sq.col] + COL_LANES[sq.col],
  row: ROW_LANE_AT[sq.row] + ROW_LANES[sq.row],
  cols: COL_LANE_AT[sqEnd.col] - COL_LANE_AT[sq.col] - COL_LANES[sq.col],
  rows: ROW_LANE_AT[sqEnd.row] - ROW_LANE_AT[sq.row] - ROW_LANES[sq.row],
};

// Where the robot starts: the middle of the square.
export const SPAWN: TilePoint = {
  col: TOWN_SQUARE.col + Math.floor(TOWN_SQUARE.cols / 2),
  row: TOWN_SQUARE.row + Math.floor(TOWN_SQUARE.rows / 2),
};

// Each lane as a band of tiles across one axis, [from, from + width), from
// ring to ring. A zero-width lane (two plots back to back) has no band.
export interface Band {
  readonly from: number;
  readonly width: number;
}
const bands = (at: readonly number[], lanes: readonly number[]): Band[] =>
  at.map((from, i) => ({ from, width: lanes[i] })).filter((b) => b.width > 0);
export const COL_BANDS = bands(COL_LANE_AT, COL_LANES);
export const ROW_BANDS = bands(ROW_LANE_AT, ROW_LANES);
