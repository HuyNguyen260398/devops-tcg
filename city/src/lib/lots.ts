import { placements } from "@/data/placements";
import type { TilePoint } from "./iso";
import { isRoad, tileKey } from "./roads";
import { WORLD_SIZE } from "./world";

// The town's leftover ground: every tile that is neither a road nor a
// building's plot, grouped into the blocks the roads cut it into. Each block is
// planted as a small park, so no ground in the city is left blank.

const onPlot = ({ col, row }: TilePoint) =>
  placements.some(
    ({ tile, footprint }) =>
      col >= tile.col &&
      col < tile.col + footprint.cols &&
      row >= tile.row &&
      row < tile.row + footprint.rows,
  );

const freeTiles = (): TilePoint[] =>
  Array.from({ length: WORLD_SIZE.cols * WORLD_SIZE.rows }, (_, i) => ({
    col: i % WORLD_SIZE.cols,
    row: Math.floor(i / WORLD_SIZE.cols),
  })).filter((tile) => !isRoad(tile) && !onPlot(tile));

export const findLots = (tiles: readonly TilePoint[]): TilePoint[][] => {
  const free = new Map(tiles.map((tile) => [tileKey(tile), tile]));
  const seen = new Set<string>();
  const lots: TilePoint[][] = [];

  for (const start of tiles) {
    if (seen.has(tileKey(start))) continue;
    seen.add(tileKey(start));
    const lot: TilePoint[] = [];
    const stack = [start];
    while (stack.length > 0) {
      const tile = stack.pop()!;
      lot.push(tile);
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const next = free.get(
          tileKey({ col: tile.col + dc, row: tile.row + dr }),
        );
        if (next && !seen.has(tileKey(next))) {
          seen.add(tileKey(next));
          stack.push(next);
        }
      }
    }
    lots.push(lot.sort((a, b) => a.row - b.row || a.col - b.col));
  }
  return lots;
};

export const LOTS = findLots(freeTiles());

// A lamp hides a tree when it stands straight in front of it on screen: less
// than 0.6 tiles to either side, and up to two tiles nearer the viewer. Lamps
// stand on the road, so this is about drawing, not about the ground.
export const hiddenBehind = (tree: TilePoint, lamp: TilePoint): boolean => {
  const across = lamp.col - lamp.row - (tree.col - tree.row);
  const nearer = lamp.col + lamp.row - (tree.col + tree.row);
  return Math.abs(across) < 0.6 && nearer > 0 && nearer < 2;
};

const middleOf = ({ col, row }: TilePoint): TilePoint => ({
  col: col + 0.5,
  row: row + 0.5,
});

// Where a lot's trees stand: 2 in a small lot, 4 from 5 tiles, 6 from 12,
// one in the middle of each chosen tile. The tiles no lamp hides are ordered
// across the screen and the trees spread from one end to the other, so two
// trees in a 2x2 park stand side by side rather than one behind the other.
export const treesIn = (
  lot: readonly TilePoint[],
  lamps: readonly TilePoint[] = [],
): TilePoint[] => {
  const open = lot
    .map(middleOf)
    .filter((tree) => !lamps.some((lamp) => hiddenBehind(tree, lamp)))
    .sort((a, b) => a.col - a.row - (b.col - b.row) || a.row - b.row);
  const wanted = lot.length >= 12 ? 6 : lot.length >= 5 ? 4 : 2;
  const count = Math.min(wanted, open.length);
  if (count === 1) return [open[Math.floor(open.length / 2)]];
  return Array.from(
    { length: count },
    (_, i) => open[Math.round((i * (open.length - 1)) / (count - 1))],
  );
};
