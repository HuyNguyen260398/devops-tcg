import { PLAIN, type Material, type MeshData } from "@/scene/modelFormat";
import type { Rgb } from "./paint";

// Plain solids built corner by corner, for what no drawing exists to lift:
// the second city's ground and its central park. Places are in tiles, as
// everywhere in the model.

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
  ) => {
    const first = materials.length;
    for (const spot of spots) {
      positions.push(...spot);
      normals.push(...normal.map((n) => n * 127));
      colours.push(...colour);
      materials.push(material);
    }
    index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  };

  return {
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
    ring(
      { u, v }: { readonly u: number; readonly v: number },
      { from, to, sides, material }: Turning,
      hex: string,
    ) {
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
        );
      }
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
