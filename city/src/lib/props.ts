import { TOWN_SQUARE } from "@/data/roads";
import type { Footprint, TilePoint } from "./iso";
import { LOTS, treesIn } from "./lots";
import { LAMPS } from "./streets";

// Things that stand up out of the ground beside the buildings: trees, street
// lamps, the Town Square's benches and its notice board. Each is drawn in the painter's
// order with the buildings and the robot, so a tree in front of a building
// covers it and one behind is covered. Ground (paving, lawns) is not a prop.
export type TreeSpecies = "pine" | "oak" | "lollipop";

export type PropKind = "tree" | "square-tree" | "bench" | "board" | "lamp";

export interface Prop {
  readonly id: string;
  readonly kind: PropKind;
  // Where it stands, in world tiles (fractional).
  readonly at: TilePoint;
  // The tiles it covers, for the painter's order.
  readonly tile: TilePoint;
  readonly size: Footprint;
  // A park tree's kind; other props have none.
  readonly species?: TreeSpecies;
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

// Each park's trees take the species in turn, starting one further along in
// each park, so every park mixes them and each tree keeps its kind on every load.
const SPECIES: readonly TreeSpecies[] = ["pine", "oak", "lollipop"];

const LAMP_POINTS = LAMPS.map(({ at }) => at);

const parkTrees = (): Prop[] =>
  LOTS.flatMap((lot, lotIndex) =>
    treesIn(lot, LAMP_POINTS).map((at, i) => ({
      ...single("tree", at),
      species: SPECIES[(lotIndex + i) % SPECIES.length],
    })),
  );

export const PROPS: readonly Prop[] = [
  ...LAMPS.map(({ at }) => single("lamp", at)),
  ...parkTrees(),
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
