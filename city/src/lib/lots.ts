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

// Where a lot's trees stand: one for a small lot, more for a larger one,
// spread evenly through its tiles, in the middle of each chosen tile.
export const treesIn = (lot: readonly TilePoint[]): TilePoint[] => {
  const dense = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tree") === "e";
  const count = dense
    ? Math.min(lot.length, lot.length >= 12 ? 6 : lot.length >= 5 ? 4 : 2)
    : lot.length >= 12 ? 3 : lot.length >= 5 ? 2 : 1;
  return Array.from({ length: count }, (_, i) => {
    const tile = lot[Math.floor(((i + 0.5) * lot.length) / count)];
    return { col: tile.col + 0.5, row: tile.row + 0.5 };
  });
};
