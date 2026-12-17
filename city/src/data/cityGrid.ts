import type { Footprint, TilePoint } from "@/lib/iso";
import type { DistrictId } from "./districts";

// The city's one street grid. Every building stands on a 2x2 plot inside a
// 3x3 cell, with a one-tile lane along the cell's back and left edges, so
// lanes run every three tiles in both directions. A two-tile ring avenue
// goes round the outside. Districts are topics, not places: their buildings
// are mixed across the cells.

export interface TileRect extends TilePoint, Footprint {}

export const CELL = 3;
// The ring avenue's width.
export const RING = 2;
export const CELLS: Footprint = { cols: 9, rows: 7 };

// The whole world in tiles: ring, cells, the last lane, ring.
export const CITY_SIZE: Footprint = {
  cols: RING * 2 + CELLS.cols * CELL + 1,
  rows: RING * 2 + CELLS.rows * CELL + 1,
};

// The Town Square fills the middle 3x3 cells, their lanes included.
export const SQUARE_CELLS: TileRect = { col: 3, row: 2, cols: 3, rows: 3 };
// Cells left as parks.
export const PARK_CELLS: readonly TilePoint[] = [
  { col: 1, row: 1 },
  { col: 7, row: 1 },
  { col: 1, row: 5 },
  { col: 7, row: 5 },
  { col: 4, row: 6 },
];

// The tile at a cell's top corner, where its two lanes cross.
export const cellCorner = ({ col, row }: TilePoint): TilePoint => ({
  col: RING + col * CELL,
  row: RING + row * CELL,
});

// The top corner of a cell's plot.
export const plotOf = (cell: TilePoint): TilePoint => {
  const corner = cellCorner(cell);
  return { col: corner.col + 1, row: corner.row + 1 };
};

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

// Which district each building cell takes. Row by row, a cell takes the
// district with the most buildings still to place that differs from the
// cells already filled around it (left, up-left, up and up-right), so no
// two neighbours, side by side or corner to corner, share a style. Ties
// go to the district listed first. If every district is excluded the rule
// is relaxed to the left and upper neighbours, then dropped.
export const mixDistricts = (
  counts: ReadonlyArray<readonly [DistrictId, number]>,
  cells: readonly TilePoint[] = BUILDING_CELLS,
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
