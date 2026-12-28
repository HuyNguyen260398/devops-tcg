import { toScreen, type Bounds, type ScreenPoint } from "@/lib/iso";
import type { MeshData } from "@/scene/modelFormat";

// A mesh as a flat picture, for the second city where the 3D cannot run. The
// model's triangles come back to front, so painting them in turn is enough.

export interface Picture {
  readonly svg: string;
  // Where it goes, in map pixels from the mesh's own origin.
  readonly box: Bounds;
}

const TILE_HEIGHT = 32; // map pixels to a tile of height
// Each side's share of the light, as the drawn city shades its walls.
const TOP = 1;
const DOWN_ROWS = 0.9;
const DOWN_COLS = 0.78;
const SHADES = 50; // steps of light, so near-equal faces join
// Hides the seams between neighbours of one colour.
const SEAM = 0.5;

const round = (n: number) => Math.round(n * 10) / 10;
const hex = (n: number) =>
  Math.round(Math.min(255, n)).toString(16).padStart(2, "0");

export const pictureOf = ({ positions, colours, index }: MeshData): Picture => {
  const paths: { fill: string; d: string }[] = [];
  const seen: ScreenPoint[] = [];

  for (let i = 0; i < index.length; i += 3) {
    const corners = [index[i], index[i + 1], index[i + 2]];
    const [a, b, c] = corners.map((at) => {
      const [u, v, z] = positions.subarray(at * 3, at * 3 + 3);
      const { x, y } = toScreen({ col: u, row: v });
      return { u, v, z, x: round(x), y: round(y - z * TILE_HEIGHT) };
    });
    // The way it faces. Rows and heights change places in the scene, which
    // turns the cross product round (scene/modelFormat.ts).
    const e = { u: b.u - a.u, v: b.v - a.v, z: b.z - a.z };
    const f = { u: c.u - a.u, v: c.v - a.v, z: c.z - a.z };
    const u = e.z * f.v - e.v * f.z;
    const v = e.u * f.z - e.z * f.u;
    const z = e.v * f.u - e.u * f.v;
    if (u + v + z <= 0) continue;

    const light =
      (z * z * TOP + v * v * DOWN_ROWS + u * u * DOWN_COLS) /
      (z * z + v * v + u * u);
    const shade = Math.round(light * SHADES) / SHADES;
    const colour = colours.subarray(corners[0] * 3, corners[0] * 3 + 3);
    const fill = `#${[...colour].map((n) => hex(n * shade)).join("")}`;
    const d = `M${a.x} ${a.y}L${b.x} ${b.y} ${c.x} ${c.y}Z`;
    seen.push(a, b, c);
    const last = paths.at(-1);
    if (last?.fill === fill) last.d += d;
    else paths.push({ fill, d });
  }

  const span = (pick: (at: ScreenPoint) => number) => {
    const all = seen.map(pick);
    return [
      Math.floor(all.reduce((m, n) => Math.min(m, n)) - SEAM / 2),
      Math.ceil(all.reduce((m, n) => Math.max(m, n)) + SEAM / 2),
    ];
  };
  const [minX, maxX] = span(({ x }) => x);
  const [minY, maxY] = span(({ y }) => y);
  const [width, height] = [maxX - minX, maxY - minY];
  const drawn = paths
    .map(({ fill, d }) => `<path fill="${fill}" stroke="${fill}" d="${d}"/>`)
    .join("");
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${minX} ${minY} ${width} ${height}" stroke-width="${SEAM}" stroke-linejoin="round">${drawn}</svg>`,
    box: { minX, minY, maxX, maxY },
  };
};
