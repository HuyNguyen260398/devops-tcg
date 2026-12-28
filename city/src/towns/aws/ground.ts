import { BLOCK, BLOCKS, LANE, blocks, walk, type CityBlock } from "./layout";
import { AWS_GROUND, CENTRAL_PARK } from "./place";

// Everything flat in the second city, as rectangles from the ground up: the
// kerb and the road over the whole of it, road marks, a pavement under each
// block, and the central park's lawns.

export interface Slab {
  readonly col: number;
  readonly row: number;
  readonly cols: number;
  readonly rows: number;
  readonly z: number;
  readonly colour: string;
}

const PAVING = "#efe6d6";
const ASPHALT = "#b8ab99";
const MARKS = "#fbf6ec";
const PARK_PAVING = "#f4ead8";
const LAWN_EDGE = "#cdbd9f";
const LAWN = "#a9c98b";

const KERB = 0.25;
// Heights, in tiles.
const MARK_Z = 0.045;

const { col: LEFT, row: TOP, cols: WIDTH, rows: DEPTH } = AWS_GROUND;

const slab = (
  col: number,
  row: number,
  cols: number,
  rows: number,
  z: number,
  colour: string,
): Slab => ({ col, row, cols, rows, z, colour });

const DASHES = Array.from({ length: 6 }, (_, i) => i);

// The lane marks down the roads below and beside a block, and the zebra each
// has where it meets the crossing.
const marksRound = ({ at, tile: { col, row } }: CityBlock): Slab[] => {
  const middle = BLOCK + LANE / 2 - 0.03;
  const beside = at.col < BLOCKS.cols - 1;
  const below = at.row < BLOCKS.rows - 1;
  return DASHES.flatMap((i) => {
    const dash = i * 0.75;
    const bar = BLOCK + KERB + i * 0.26;
    const stop = BLOCK - 0.2;
    return [
      ...(beside
        ? [
            slab(col + middle, row + dash, 0.06, 0.4, MARK_Z, MARKS),
            slab(col + bar, row + stop, 0.13, 0.4, MARK_Z, MARKS),
          ]
        : []),
      ...(below
        ? [
            slab(col + dash, row + middle, 0.4, 0.06, MARK_Z, MARKS),
            slab(col + stop, row + bar, 0.4, 0.13, MARK_Z, MARKS),
          ]
        : []),
    ];
  });
};

const kerbed = (
  { col, row, cols, rows }: typeof AWS_GROUND,
  z: number,
  colour: string,
) => slab(col - KERB, row - KERB, cols + KERB * 2, rows + KERB * 2, z, colour);

// Four lawns to a side of the park, open down the middle and at the fountain.
const LAWNS = [
  { along: 0.1, cols: 2.6 },
  { along: 3.1, cols: 2.75 },
  { along: 10.15, cols: 2.75 },
  { along: 13.3, cols: 2.6 },
].flatMap(({ along, cols }) =>
  [0.1, 2.3].map((down) => ({
    col: CENTRAL_PARK.col + along,
    row: CENTRAL_PARK.row + down,
    cols,
    rows: 1.6,
  })),
);

export const slabs: readonly Slab[] = [
  kerbed(AWS_GROUND, 0.015, PAVING),
  slab(LEFT, TOP, WIDTH, DEPTH, 0.03, ASPHALT),
  ...walk.flatMap(marksRound),
  ...blocks.map(({ tile }) =>
    kerbed({ ...tile, cols: BLOCK, rows: BLOCK }, 0.06, PAVING),
  ),
  kerbed(CENTRAL_PARK, 0.06, PARK_PAVING),
  ...LAWNS.map(({ col, row, cols, rows }) =>
    slab(col - 0.05, row - 0.05, cols + 0.1, rows + 0.1, 0.068, LAWN_EDGE),
  ),
  ...LAWNS.map(({ col, row, cols, rows }) =>
    slab(col, row, cols, rows, 0.076, LAWN),
  ),
];
