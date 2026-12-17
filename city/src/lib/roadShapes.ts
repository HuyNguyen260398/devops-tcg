import { AVENUES } from "@/data/roads";
import { footprintCorners, toScreen, type TilePoint } from "./iso";
import { tileKey } from "./roads";

// Turns a set of road tiles into a few SVG paths: the paving as one path of
// row runs, and its kerb as one path of the edges where the paving stops.
// However many tiles a road covers, it costs one element per path.

const round = (n: number) => Math.round(n * 100) / 100;
const pt = ({ x, y }: { x: number; y: number }) => `${round(x)} ${round(y)}`;

// Consecutive tiles along a row become one parallelogram.
export const pavingPath = (tiles: readonly TilePoint[]): string => {
  const byRow = new Map<number, number[]>();
  for (const { col, row } of tiles) {
    byRow.set(row, [...(byRow.get(row) ?? []), col]);
  }

  const parts: string[] = [];
  for (const [row, cols] of [...byRow].sort(([a], [b]) => a - b)) {
    const sorted = [...cols].sort((a, b) => a - b);
    let start = sorted[0];
    for (let i = 1; i <= sorted.length; i++) {
      if (i === sorted.length || sorted[i] !== sorted[i - 1] + 1) {
        const corners = footprintCorners(
          { col: start, row },
          { cols: sorted[i - 1] - start + 1, rows: 1 },
        );
        parts.push(`M${corners.map(pt).join("L")}Z`);
        start = sorted[i];
      }
    }
  }
  return parts.join("");
};

// The tile edges where the paving meets anything that is not paving.
export const kerbPath = (tiles: readonly TilePoint[]): string => {
  const paved = new Set(tiles.map(tileKey));
  const has = (col: number, row: number) => paved.has(tileKey({ col, row }));
  const edge = (a: TilePoint, b: TilePoint) =>
    `M${pt(toScreen(a))}L${pt(toScreen(b))}`;

  return tiles
    .flatMap(({ col, row }) => [
      has(col, row - 1) ? "" : edge({ col, row }, { col: col + 1, row }),
      has(col + 1, row)
        ? ""
        : edge({ col: col + 1, row }, { col: col + 1, row: row + 1 }),
      has(col, row + 1)
        ? ""
        : edge({ col, row: row + 1 }, { col: col + 1, row: row + 1 }),
      has(col - 1, row) ? "" : edge({ col, row }, { col, row: row + 1 }),
    ])
    .join("");
};

// A dashed line down the middle of each avenue, along its long side.
export const centreLinePath = (): string =>
  AVENUES.map(({ col, row, cols, rows }) => {
    const [from, to] =
      cols >= rows
        ? [
            { col, row: row + rows / 2 },
            { col: col + cols, row: row + rows / 2 },
          ]
        : [
            { col: col + cols / 2, row },
            { col: col + cols / 2, row: row + rows },
          ];
    return `M${pt(toScreen(from))}L${pt(toScreen(to))}`;
  }).join("");
