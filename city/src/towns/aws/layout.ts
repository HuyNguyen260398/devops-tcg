import type { TilePoint } from "@/lib/iso";
import type { TreeSpecies } from "@/lib/props";
import type { Plot, RoadPlan } from "@/lib/roads";
import { lent } from "@/towns/lent";
import { kindOf, TOPS, type Kind } from "./kinds";
import { AWS_GROUND, CENTRAL_PARK } from "./place";
import { QUARTERS } from "./services";

// The second city's streets and plots, in world tiles: 11 by 7 blocks of four
// 2x2 plots, a two-lane road between every two blocks and a ring avenue round
// them. The three blocks in the middle are the central park.

export interface ServicePlot extends Plot {
  // Which of QUARTERS it belongs to.
  readonly quarter: number;
  // Which of the 82 shared buildings stands on it.
  readonly shape: number;
  // Which of its quarter's own, if it has any (kinds.ts).
  readonly kind: Kind | undefined;
}

const RING = 2;
export const BLOCK = 4;
export const LANE = 2;
export const BLOCKS = { cols: 11, rows: 7 } as const;
const PITCH = BLOCK + LANE;
const { col: LEFT, row: TOP, cols: WIDTH, rows: DEPTH } = AWS_GROUND;

export interface CityBlock {
  // Its place among the blocks.
  readonly at: TilePoint;
  // Its top corner, in world tiles.
  readonly tile: TilePoint;
}

const inPark = ({ col, row }: TilePoint) =>
  col >= CENTRAL_PARK.col &&
  col < CENTRAL_PARK.col + CENTRAL_PARK.cols &&
  row === CENTRAL_PARK.row;

// The blocks in walking order: along one row, and back along the next.
export const walk: readonly CityBlock[] = Array.from(
  { length: BLOCKS.rows * BLOCKS.cols },
  (_, i) => {
    const row = Math.floor(i / BLOCKS.cols);
    const along = i % BLOCKS.cols;
    const col = row % 2 ? BLOCKS.cols - 1 - along : along;
    return {
      at: { col, row },
      tile: { col: LEFT + RING + col * PITCH, row: TOP + RING + row * PITCH },
    };
  },
);
export const blocks = walk.filter(({ tile }) => !inPark(tile));

// The plots of a block, in the direction its row is walked.
const FORWARDS = [
  { col: 0, row: 0 },
  { col: 0, row: 2 },
  { col: 2, row: 0 },
  { col: 2, row: 2 },
];
const BACKWARDS = [...FORWARDS.slice(2), ...FORWARDS.slice(0, 2)];
const cells: readonly TilePoint[] = blocks.flatMap(({ at, tile }) =>
  (at.row % 2 ? BACKWARDS : FORWARDS).map(({ col, row }) => ({
    col: tile.col + col,
    row: tile.row + row,
  })),
);

// Every quarter has a landmark and up to three more shapes, which its other
// services share. Where kinds.ts does not say who stands in what, the first
// service has the landmark.
const sharedShapes = (services: number) =>
  services === 1 ? 0 : services < 4 ? 1 : 3;
const firstShape = QUARTERS.map((_, quarter) =>
  QUARTERS.slice(0, quarter).reduce(
    (sum, { services }) => sum + 1 + sharedShapes(services.length),
    0,
  ),
);
const buildings = QUARTERS.flatMap(({ id: quarterId, services }, quarter) =>
  services.map(({ id }, i) => {
    const kind = kindOf(quarterId, i);
    return {
      id,
      quarter,
      kind,
      shape:
        firstShape[quarter] +
        (kind ?? (i === 0 ? 0 : 1 + ((i * 7) % sharedShapes(services.length)))),
    };
  }),
);

// Every so many plots, one is a park, until the spare ones are used up.
const SPARE = cells.length - buildings.length;
const EVERY = Math.floor(cells.length / SPARE);
const isPark = (cell: number) =>
  cell % EVERY === EVERY - 1 && Math.floor(cell / EVERY) < SPARE;

// Its gardens, which the parks take in turn.
export const PARK_KINDS = 5;
export const parks: readonly TilePoint[] = cells.filter((_, i) => isPark(i));
const free = cells.filter((_, i) => !isPark(i));
export const plots: readonly ServicePlot[] = buildings.map((building, i) => ({
  ...building,
  tile: free[i],
  footprint: { cols: 2, rows: 2 },
}));

// How far a plot's building rises above its highest corner, in world pixels:
// its own, or the first city's that it is stamped from.
export const topOf = ({ quarter, shape, kind }: ServicePlot): number =>
  kind === undefined
    ? lent.devops.buildings[shape].top
    : TOPS[QUARTERS[quarter].id][kind];

// One lamp on every block's front corner, and one on every other's back corner.
const VERGE = 0.12;
export const lamps: readonly TilePoint[] = blocks.flatMap(({ at, tile }) => [
  ...((at.col + at.row) % 2 === 0
    ? [{ col: tile.col - VERGE, row: tile.row - VERGE }]
    : []),
  { col: tile.col + BLOCK + VERGE, row: tile.row + BLOCK + VERGE },
]);

// Two staggered rows on each of the central park's lawns.
const KINDS: readonly TreeSpecies[] = ["pine", "oak", "lollipop"];
const ALONG = [
  0.45, 1.25, 2.05, 3.45, 4.3, 5.15, 10.75, 11.6, 12.45, 13.75, 14.6, 15.4,
];
export const parkTrees: readonly {
  readonly at: TilePoint;
  readonly species: TreeSpecies;
}[] = ALONG.flatMap((along, i) => {
  const tree = (col: number, row: number, kind: number) => ({
    at: { col: CENTRAL_PARK.col + col, row: CENTRAL_PARK.row + row },
    species: KINDS[kind % KINDS.length],
  });
  const outer = [tree(along, 0.5, i), tree(along, 3.5, i + 1)];
  return i % 3 === 2
    ? outer
    : [...outer, tree(along + 0.42, 1.2, i + 2), tree(along + 0.42, 2.75, i)];
});

const lanes = (from: number, count: number) =>
  Array.from({ length: count - 1 }, (_, i) => ({
    from: from + RING + BLOCK + i * PITCH,
    width: LANE,
  }));
// The park's gates, on either side of the fountain.
const GATES = [CENTRAL_PARK.row, CENTRAL_PARK.row + CENTRAL_PARK.rows - 1];

export const roadPlan: RoadPlan = {
  ground: AWS_GROUND,
  avenues: [
    { ...AWS_GROUND, rows: RING },
    { ...AWS_GROUND, row: TOP + DEPTH - RING, rows: RING },
    { ...AWS_GROUND, cols: RING },
    { ...AWS_GROUND, col: LEFT + WIDTH - RING, cols: RING },
  ],
  square: CENTRAL_PARK,
  plaza: GATES.flatMap((row) => [
    { col: 105, row },
    { col: 106, row },
  ]),
  colBands: lanes(LEFT, BLOCKS.cols),
  rowBands: lanes(TOP, BLOCKS.rows),
};
