import { toScreen } from "@/lib/iso";
import type { MeshData } from "./modelFormat";

// Where a building answers a tap once the 3D city has taken over its drawing:
// what the viewer sees of it, as one path in the map's coordinates. It is cut
// into thin rows, which keeps it small however detailed the building is.

const ROW = 3; // map pixels
const HEIGHT = 32; // map pixels to a tile of height
// Gaps in a row this small are only where two shapes meet.
const SEAM = 1;

const round = (n: number) => Math.round(n * 10) / 10;

const pathOf = (rows: ReadonlyMap<number, [number, number][]>): string => {
  const boxes: string[] = [];
  rows.forEach((spans, row) => {
    spans.sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [];
    for (const [from, to] of spans) {
      const last = merged.at(-1);
      if (last && from <= last[1] + SEAM) last[1] = Math.max(last[1], to);
      else merged.push([from, to]);
    }
    for (const [from, to] of merged) {
      const width = round(to - from);
      if (width > 0)
        boxes.push(`M${round(from)} ${row * ROW}h${width}v${ROW}h-${width}z`);
    }
  });
  return boxes.join("");
};

// One path for each of `count` parts, in their order from `firstPart` on.
export const outlinesOf = (
  { positions, parts, index }: MeshData,
  count: number,
  firstPart = 1,
): string[] => {
  const rows = Array.from(
    { length: count },
    () => new Map<number, [number, number][]>(),
  );
  const corner = (i: number) => {
    const at = index[i] * 3;
    const { x, y } = toScreen({ col: positions[at], row: positions[at + 1] });
    return { x, y: y - positions[at + 2] * HEIGHT };
  };
  for (let i = 0; i < index.length; i += 3) {
    const mine = rows[parts[index[i]] - firstPart];
    if (!mine) continue;
    const corners = [corner(i), corner(i + 1), corner(i + 2)];
    const top = Math.min(...corners.map(({ y }) => y));
    const bottom = Math.max(...corners.map(({ y }) => y));
    // Every row whose middle the triangle crosses.
    for (
      let row = Math.ceil(top / ROW - 0.5);
      (row + 0.5) * ROW <= bottom;
      row += 1
    ) {
      const y = (row + 0.5) * ROW;
      let from = Infinity;
      let to = -Infinity;
      corners.forEach((a, k) => {
        const b = corners[(k + 1) % 3];
        if (a.y === b.y || Math.min(a.y, b.y) > y || Math.max(a.y, b.y) < y)
          return;
        const x = a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
        from = Math.min(from, x);
        to = Math.max(to, x);
      });
      if (from > to) continue;
      const spans = mine.get(row);
      if (spans) spans.push([from, to]);
      else mine.set(row, [[from, to]]);
    }
  }
  return rows.map(pathOf);
};
