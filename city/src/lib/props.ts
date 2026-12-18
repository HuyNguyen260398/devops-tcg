import { TOWN_SQUARE } from "@/data/roads";
import type { Footprint, TilePoint } from "./iso";
import { LOTS, treesIn } from "./lots";
import { CARS, LAMPS, type Axis } from "./streets";

// Things that stand up out of the ground beside the buildings: trees, street
// lamps, parked cars, the Town Square's benches and its notice board. Each is drawn in the painter's
// order with the buildings and the robot, so a tree in front of a building
// covers it and one behind is covered. Ground (paving, lawns) is not a prop.
export type PropKind =
  "tree" | "square-tree" | "bench" | "board" | "lamp" | "car";

export interface Prop {
  readonly id: string;
  readonly kind: PropKind;
  // Where it stands, in world tiles (fractional).
  readonly at: TilePoint;
  // The tiles it covers, for the painter's order.
  readonly tile: TilePoint;
  readonly size: Footprint;
  // A car's heading, and which of the car colours it is painted.
  readonly axis?: Axis;
  readonly tone?: number;
}

const ONE: Footprint = { cols: 1, rows: 1 };

const cellOf = ({ col, row }: TilePoint): TilePoint => ({
  col: Math.floor(col),
  row: Math.floor(row),
});

const single = (kind: PropKind, at: TilePoint): Prop => ({
  id: `${kind}@${at.col},${at.row}`,
  kind,
  at,
  tile: cellOf(at),
  size: ONE,
});

const square = (u: number, v: number): TilePoint => ({
  col: TOWN_SQUARE.col + u,
  row: TOWN_SQUARE.row + v,
});

const { cols, rows } = TOWN_SQUARE;

// The board's posts stand in one row of the square, so the robot walking the
// row in front of it passes in front, and the row behind passes behind.
export const BOARD = square(cols / 2 - 0.55, rows / 2 - 1.44);
export const BOARD_SIZE = { w: 1.1, d: 0.1 } as const;

export const PROPS: readonly Prop[] = [
  ...LAMPS.map(({ at }) => single("lamp", at)),
  ...CARS.map(({ at, axis, tone }) => ({
    ...single("car", at),
    axis,
    tone,
  })),
  ...LOTS.flatMap(treesIn).map((at) => single("tree", at)),
  ...[
    square(0.8, 0.8),
    square(cols - 0.8, 0.8),
    square(0.8, rows - 0.8),
    square(cols - 0.8, rows - 0.8),
  ].map((at) => single("square-tree", at)),
  // Benches sit wholly inside one tile each.
  ...[square(2.05, rows / 2 + 1.6), square(cols - 3.95, rows / 2 + 1.6)].map(
    (at) => single("bench", at),
  ),
  {
    id: "board",
    kind: "board",
    at: BOARD,
    tile: cellOf(BOARD),
    size: {
      cols: Math.ceil(BOARD.col + BOARD_SIZE.w) - Math.floor(BOARD.col),
      rows: 1,
    },
  },
];
