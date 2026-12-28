import type { SceneArrays } from "./arrays";

// Finds the lines worth drawing round the city's shapes: where a surface
// ends, and where two meet at a sharp angle. It is too much work for one
// frame on a phone, so it is a generator that rests every so often, and the
// caller goes on with it whenever the browser is idle.

const SHARP = Math.cos((40 * Math.PI) / 180);
const TRIANGLES_A_TURN = 600;
// Corners closer than this are the same place.
const GRID = 256;

// Lines on the ground's own layers would only be noise.
export const EDGE_FLOOR = 0.1;

type Arrays = Pick<SceneArrays, "position" | "index">;

interface Edge {
  readonly from: number;
  readonly to: number;
  readonly normal: readonly [number, number, number];
  drawn: boolean;
}

// Returns pairs of corners, as indices into the mesh's own.
export function* edgesOf(
  { position, index }: Arrays,
  // Whether a triangle whose highest corner is here is drawn round at all.
  wanted: (x: number, y: number, z: number) => boolean,
): Generator<void, Uint32Array> {
  const places = new Map<string, number>();
  const placeOf = (corner: number) => {
    const key = [0, 1, 2]
      .map((k) => Math.round(position[corner * 3 + k] * GRID))
      .join();
    const known = places.get(key);
    if (known !== undefined) return known;
    places.set(key, corner);
    return corner;
  };
  const edges = new Map<string, Edge>();
  const at = (corner: number, axis: number) => position[corner * 3 + axis];

  for (let i = 0; i < index.length; i += 3) {
    if (i > 0 && (i / 3) % TRIANGLES_A_TURN === 0) yield;
    const corners = [index[i], index[i + 1], index[i + 2]];
    const highest = corners.reduce((a, b) => (at(b, 1) > at(a, 1) ? b : a));
    if (!wanted(at(highest, 0), at(highest, 1), at(highest, 2))) continue;

    const [a, b, c] = corners;
    const [ex, ey, ez] = [0, 1, 2].map((k) => at(b, k) - at(a, k));
    const [fx, fy, fz] = [0, 1, 2].map((k) => at(c, k) - at(a, k));
    const across = [ey * fz - ez * fy, ez * fx - ex * fz, ex * fy - ey * fx];
    const length = Math.hypot(...across) || 1;
    const normal = across.map((n) => n / length) as unknown as Edge["normal"];

    const ends = corners.map(placeOf);
    for (let k = 0; k < 3; k += 1) {
      const [from, to] = [ends[k], ends[(k + 1) % 3]];
      if (from === to) continue;
      const key = from < to ? `${from},${to}` : `${to},${from}`;
      const other = edges.get(key);
      if (other) {
        const angle = [0, 1, 2].reduce(
          (sum, n) => sum + normal[n] * other.normal[n],
          0,
        );
        other.drawn = angle < SHARP;
      } else {
        edges.set(key, { from, to, normal, drawn: true });
      }
    }
  }

  const pairs: number[] = [];
  edges.forEach(({ from, to, drawn }) => {
    if (drawn) pairs.push(from, to);
  });
  return Uint32Array.from(pairs);
}
