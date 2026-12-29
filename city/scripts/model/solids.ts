import { PLAIN, type Material, type MeshData } from "@/scene/modelFormat";
import type { Rgb } from "./paint";

// Plain solids built corner by corner, for what no drawing exists to lift:
// the second city's ground, its central park and its own buildings. Places are
// in tiles, as everywhere in the model.

export type Spot = readonly [u: number, v: number, z: number];

export const rgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

export interface Block {
  readonly u: number;
  readonly v: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
}
// A round wall about a middle, from one circle to the next.
export interface Turning {
  readonly from: { readonly r: number; readonly z: number };
  readonly to: { readonly r: number; readonly z: number };
  readonly sides: number;
  readonly material?: Material;
}

// How far a pane stands off its wall.
const PROUD = 0.008;
const VAULT_STEPS = 6;
// Where a dome's rings are, in shares of its height.
const DOME_RINGS = [0, 0.55, 0.85, 1];

const less = (a: Spot, b: Spot): Spot => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
// Across two edges. Rows and heights change places in the scene, which turns
// the product round (scene/modelFormat.ts).
const across = (e: Spot, f: Spot): Spot => [
  e[2] * f[1] - e[1] * f[2],
  e[0] * f[2] - e[2] * f[0],
  e[1] * f[0] - e[0] * f[1],
];

export const solids = () => {
  const positions: number[] = [];
  const normals: number[] = [];
  const colours: number[] = [];
  const materials: number[] = [];
  const index: number[] = [];

  const quad = (
    spots: readonly [Spot, Spot, Spot, Spot],
    normal: Spot,
    colour: Rgb,
    material: Material = PLAIN,
    // Whether its last two corners are one.
    pointed = false,
  ) => {
    const first = materials.length;
    for (const spot of spots) {
      positions.push(...spot);
      normals.push(...normal.map((n) => n * 127));
      colours.push(...colour);
      materials.push(material);
    }
    index.push(first, first + 1, first + 2);
    if (!pointed) index.push(first, first + 2, first + 3);
  };

  // A flat face of three or four corners, given in either direction: it is
  // turned to face `out`.
  const face = (
    spots: readonly Spot[],
    out: Spot,
    hex: string,
    material: Material = PLAIN,
  ) => {
    const way = across(less(spots[1], spots[0]), less(spots[2], spots[0]));
    const along = way[0] * out[0] + way[1] * out[1] + way[2] * out[2];
    const size = Math.hypot(...way) * Math.sign(along);
    const first = materials.length;
    for (const spot of along > 0 ? spots : [...spots].reverse()) {
      positions.push(...spot);
      normals.push(...way.map((n) => (n / size) * 127));
      colours.push(...rgb(hex));
      materials.push(material);
    }
    index.push(first, first + 1, first + 2);
    if (spots.length === 4) index.push(first, first + 2, first + 3);
  };

  // A roof over a block whose ridge or barrel runs along one way: `profile`
  // is its outline across that way, from 0 to 1 and in shares of its height.
  const roofOver = (
    { u, v, z, w, d, h }: Block,
    along: "u" | "v",
    profile: readonly (readonly [number, number])[],
    roof: string,
    wall: string,
    wallMaterial?: Material,
  ) => {
    const at = (end: 0 | 1, [side, up]: readonly [number, number]): Spot =>
      along === "u"
        ? [u + end * w, v + side * d, z + up * h]
        : [u + side * w, v + end * d, z + up * h];
    const steps = profile.slice(1).map((to, i) => [profile[i], to] as const);
    for (const end of [0, 1] as const) {
      const out = end * 2 - 1;
      for (const [a, b] of steps) {
        // Its feet, where it is not on the floor already.
        const feet = [b, a].filter(([, up]) => up > 0);
        const spots = [a, b, ...feet.map(([side]) => [side, 0] as const)].map(
          (spot) => at(end, spot),
        );
        face(
          spots,
          along === "u" ? [out, 0, 0] : [0, out, 0],
          wall,
          wallMaterial,
        );
      }
      if (end === 0)
        for (const [a, b] of steps) {
          const side = a[0] + b[0] - 1;
          face(
            [at(0, a), at(0, b), at(1, b), at(1, a)],
            along === "u" ? [0, side, 1] : [side, 0, 1],
            roof,
          );
        }
    }
  };

  const ring = (
    { u, v }: { readonly u: number; readonly v: number },
    { from, to, sides, material }: Turning,
    hex: string,
  ) => {
    const length = Math.hypot(to.r - from.r, to.z - from.z);
    const out = (to.z - from.z) / length;
    const up = (from.r - to.r) / length;
    const on = (angle: number, r: number, z: number): Spot => [
      u + Math.cos(angle) * r,
      v + Math.sin(angle) * r,
      z,
    ];
    for (let i = 0; i < sides; i++) {
      const [a, b] = [i, i + 1].map((k) => ((k + 0.5) / sides) * Math.PI * 2);
      const middle = (a + b) / 2;
      quad(
        [
          on(b, from.r, from.z),
          on(a, from.r, from.z),
          on(a, to.r, to.z),
          on(b, to.r, to.z),
        ],
        [Math.cos(middle) * out, Math.sin(middle) * out, up],
        rgb(hex),
        material,
        to.r === 0,
      );
    }
  };

  return {
    ring,
    // A pitched roof, `h` high at its ridge.
    gable: (block: Block, along: "u" | "v", roof: string, wall: string) =>
      roofOver(
        block,
        along,
        [
          [0, 0],
          [0.5, 1],
          [1, 0],
        ],
        roof,
        wall,
      ),
    // Half a barrel.
    vault: (
      block: Block,
      along: "u" | "v",
      roof: string,
      wall: string,
      wallMaterial?: Material,
    ) =>
      roofOver(
        block,
        along,
        Array.from({ length: VAULT_STEPS + 1 }, (_, i) => {
          const angle = (i / VAULT_STEPS) * Math.PI;
          // No rounding error at the ends.
          const up = i % VAULT_STEPS ? Math.sin(angle) : 0;
          return [(1 - Math.cos(angle)) / 2, up] as const;
        }),
        roof,
        wall,
        wallMaterial,
      ),
    dome(
      at: { readonly u: number; readonly v: number },
      r: number,
      z: number,
      hex: string,
      sides = 12,
    ) {
      const level = (up: number) => ({
        r: r * Math.sqrt(1 - up * up),
        z: z + r * up,
      });
      DOME_RINGS.slice(1).forEach((up, i) =>
        ring(at, { from: level(DOME_RINGS[i]), to: level(up), sides }, hex),
      );
    },
    // A round post or tank, with a lid.
    post(
      at: { readonly u: number; readonly v: number },
      r: number,
      z: number,
      h: number,
      hex: string,
      sides = 8,
    ) {
      const top = { r, z: z + h };
      ring(at, { from: { r, z }, to: top, sides }, hex);
      ring(at, { from: top, to: { r: 0, z: z + h }, sides }, hex);
    },
    // A plain sheet, falling from `h` at the back to nothing in front.
    slope: ({ u, v, z, w, d, h }: Block, hex: string) =>
      face(
        [
          [u, v, z + h],
          [u, v + d, z],
          [u + w, v + d, z],
          [u + w, v, z + h],
        ],
        [0, 0, 1],
        hex,
      ),
    // A window or door on one of the walls in sight. `at` is its corner on the
    // wall with the least u or v.
    pane(
      wall: "south" | "east",
      [u, v, z]: Spot,
      w: number,
      h: number,
      hex: string,
      material?: Material,
    ) {
      const on = (along: number, up: number): Spot =>
        wall === "south"
          ? [u + along, v + PROUD, z + up]
          : [u + PROUD, v + along, z + up];
      face(
        [on(0, 0), on(w, 0), on(w, h), on(0, h)],
        wall === "south" ? [0, 1, 0] : [1, 0, 0],
        hex,
        material,
      );
    },
    face,
    flat(
      { u, v, z, w, d }: Omit<Block, "h">,
      hex: string,
      material?: Material,
    ) {
      quad(
        [
          [u, v, z],
          [u, v + d, z],
          [u + w, v + d, z],
          [u + w, v, z],
        ],
        [0, 0, 1],
        rgb(hex),
        material,
      );
    },
    box({ u, v, z, w, d, h }: Block, hex: string) {
      const colour = rgb(hex);
      const [e, s, top] = [u + w, v + d, z + h];
      quad(
        [
          [u, v, top],
          [u, s, top],
          [e, s, top],
          [e, v, top],
        ],
        [0, 0, 1],
        colour,
      );
      quad(
        [
          [u, s, z],
          [e, s, z],
          [e, s, top],
          [u, s, top],
        ],
        [0, 1, 0],
        colour,
      );
      quad(
        [
          [e, s, z],
          [e, v, z],
          [e, v, top],
          [e, s, top],
        ],
        [1, 0, 0],
        colour,
      );
      quad(
        [
          [e, v, z],
          [u, v, z],
          [u, v, top],
          [e, v, top],
        ],
        [0, -1, 0],
        colour,
      );
      quad(
        [
          [u, v, z],
          [u, s, z],
          [u, s, top],
          [u, v, top],
        ],
        [-1, 0, 0],
        colour,
      );
    },
    // A thin thread from one spot to another, turned to the viewer.
    strand(a: Spot, b: Spot, width: number, hex: string, material?: Material) {
      const k = width / Math.SQRT2;
      quad(
        [
          [a[0] - k, a[1] + k, a[2]],
          [b[0] - k, b[1] + k, b[2]],
          [b[0] + k, b[1] - k, b[2]],
          [a[0] + k, a[1] - k, a[2]],
        ],
        [0.47, 0.47, 0.63],
        rgb(hex),
        material,
      );
    },
    build: (): MeshData => ({
      positions: Float32Array.from(positions),
      normals: Int8Array.from(normals),
      colours: Uint8Array.from(colours),
      materials: Uint8Array.from(materials),
      parts: new Uint16Array(materials.length),
      index: Uint32Array.from(index),
    }),
  };
};
