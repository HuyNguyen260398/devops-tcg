import type { Footprint, TilePoint } from "@/lib/iso";
import type { DistrictId } from "./districts";

// The city's one street grid. Every building stands on a 2x2 plot in a cell
// of the 11x9 grid, with a lane of its own width before each cell along both
// axes (see COL_LANES). A two-tile ring avenue goes round the outside. Districts are topics, not places: their buildings
// are mixed across the cells, except on the street along the top-right edge.

export interface TileRect extends TilePoint, Footprint {}

// The ring avenue's width.
export const RING = 2;
export const CELLS: Footprint = { cols: 11, rows: 9 };

// The width of the lane before each cell, and after the last, per axis.
// Plots pair up back to back into city blocks (a zero-width lane), and
// two-lane roads run between the blocks and round the Town Square. The
// square's own columns make blocks one plot wide.
export const COL_LANES: readonly number[] = [
  0, 0, 2, 0, 2, 1, 1, 2, 0, 2, 0, 0,
];
export const ROW_LANES: readonly number[] = [0, 2, 0, 2, 1, 1, 2, 0, 2, 0];

// Where each lane starts along an axis (index i: the lane before cell i).
const starts = (lanes: readonly number[]): number[] => {
  const out: number[] = [];
  let at = RING;
  lanes.forEach((w) => {
    out.push(at);
    at += w + 2;
  });
  return out;
};
export const COL_LANE_AT = starts(COL_LANES);
export const ROW_LANE_AT = starts(ROW_LANES);

// The whole world in tiles: ring, plots and lanes, ring.
export const CITY_SIZE: Footprint = {
  cols:
    COL_LANE_AT[COL_LANES.length - 1] + COL_LANES[COL_LANES.length - 1] + RING,
  rows:
    ROW_LANE_AT[ROW_LANES.length - 1] + ROW_LANES[ROW_LANES.length - 1] + RING,
};

// The Town Square fills 3x3 cells, their lanes included, in the middle of the
// city: a street along each side of it stands beyond the blocks.
export const SQUARE_CELLS: TileRect = { col: 4, row: 3, cols: 3, rows: 3 };
// The street along the city's top-right edge, between the ring avenue and a
// road of its own.
const cellRow = (row: number): readonly TilePoint[] =>
  Array.from({ length: CELLS.cols }, (_, col) => ({ col, row }));
const STREET_ROW = cellRow(0);
// Its mirror image along the bottom-left edge.
const FRONT_ROW = cellRow(CELLS.rows - 1);
// Its plots that are built on, in tour order. They belong to one district, so
// its buildings stand side by side instead of being mixed in with the rest.
export const STREET_DISTRICT: DistrictId = "aqueduct";
export const STREET_CELLS: readonly TilePoint[] = STREET_ROW.slice(3, 10);

// Cells left as parks. Building on one can put two buildings of a style side
// by side, since it deals the whole city again: layout.test.ts says if it does.
export const PARK_CELLS: readonly TilePoint[] = [
  { col: 1, row: 2 },
  { col: 9, row: 2 },
  { col: 1, row: 6 },
  { col: 9, row: 6 },
  { col: 5, row: 1 },
  { col: 5, row: 7 },
  { col: 3, row: 4 },
  { col: 7, row: 4 },
  { col: 0, row: 4 },
  { col: 10, row: 4 },
  { col: 7, row: 1 },
  ...STREET_ROW.filter((cell) => !STREET_CELLS.includes(cell)),
  ...FRONT_ROW,
];

// The tile at a cell's top corner, where its two lanes cross.
export const cellCorner = ({ col, row }: TilePoint): TilePoint => ({
  col: COL_LANE_AT[col],
  row: ROW_LANE_AT[row],
});

// The top corner of a cell's plot.
export const plotOf = (cell: TilePoint): TilePoint => ({
  col: COL_LANE_AT[cell.col] + COL_LANES[cell.col],
  row: ROW_LANE_AT[cell.row] + ROW_LANES[cell.row],
});

const inRect = ({ col, row }: TilePoint, rect: TileRect) =>
  col >= rect.col &&
  col < rect.col + rect.cols &&
  row >= rect.row &&
  row < rect.row + rect.rows;

const same = (a: TilePoint, b: TilePoint) => a.col === b.col && a.row === b.row;

// The cells that take a building, row by row.
export const BUILDING_CELLS: readonly TilePoint[] = Array.from(
  { length: CELLS.cols * CELLS.rows },
  (_, i) => ({ col: i % CELLS.cols, row: Math.floor(i / CELLS.cols) }),
).filter(
  (cell) =>
    !inRect(cell, SQUARE_CELLS) && !PARK_CELLS.some((park) => same(park, cell)),
);

// The cells every other district is mixed over. The street is left out, so
// building on it moves nothing else.
export const MIXED_CELLS: readonly TilePoint[] = BUILDING_CELLS.filter(
  (cell) => !STREET_CELLS.some((street) => same(street, cell)),
);

// Which district each mixed cell takes. Row by row, a cell takes the
// district with the most buildings still to place that differs from the
// cells already filled around it (left, up-left, up and up-right), so no
// two neighbours, side by side or corner to corner, share a style. Ties
// go to the district listed first. If every district is excluded the rule
// is relaxed to the left and upper neighbours, then dropped.
export const mixDistricts = (
  counts: ReadonlyArray<readonly [DistrictId, number]>,
  cells: readonly TilePoint[] = MIXED_CELLS,
): DistrictId[] => {
  const left = new Map(counts.map(([id, n]) => [id, n]));
  const placed = new Map<string, DistrictId>();
  const key = ({ col, row }: TilePoint) => `${col},${row}`;
  const near = (cell: TilePoint, offsets: readonly [number, number][]) =>
    new Set(
      offsets
        .map(([dc, dr]) =>
          placed.get(key({ col: cell.col + dc, row: cell.row + dr })),
        )
        .filter((id): id is DistrictId => id !== undefined),
    );
  const ALL: [number, number][] = [
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
  ];
  const SIDES: [number, number][] = [
    [-1, 0],
    [0, -1],
  ];

  return cells.map((cell) => {
    const ranked = counts
      .map(([id]) => id)
      .filter((id) => (left.get(id) ?? 0) > 0)
      .sort((a, b) => (left.get(b) ?? 0) - (left.get(a) ?? 0));
    const pick =
      ranked.find((id) => !near(cell, ALL).has(id)) ??
      ranked.find((id) => !near(cell, SIDES).has(id)) ??
      ranked[0];
    if (!pick) throw new Error("More cells than buildings to mix");
    left.set(pick, (left.get(pick) ?? 0) - 1);
    placed.set(key(cell), pick);
    return pick;
  });
};
