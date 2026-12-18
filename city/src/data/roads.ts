import type { TilePoint } from "@/lib/iso";
import {
  CELL,
  CITY_SIZE,
  RING,
  SQUARE_CELLS,
  cellCorner,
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

// The Town Square: the middle cells, their lanes included.
export const TOWN_SQUARE: TileRect = {
  ...cellCorner(SQUARE_CELLS),
  cols: SQUARE_CELLS.cols * CELL + 1,
  rows: SQUARE_CELLS.rows * CELL + 1,
};

// Where the robot starts: the middle of the square.
export const SPAWN: TilePoint = {
  col: TOWN_SQUARE.col + Math.floor(TOWN_SQUARE.cols / 2),
  row: TOWN_SQUARE.row + Math.floor(TOWN_SQUARE.rows / 2),
};

// A lane runs every CELL tiles in both directions, between the ring's inner
// edges.
export const LANE_EVERY = CELL;
