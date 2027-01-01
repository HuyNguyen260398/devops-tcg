import type { Material } from "@/scene/modelFormat";
import type { Spot } from "../solids";
import { DARK, STEEL, type Plot } from "./kit";

// Shapes more than one quarter's buildings are made with.

export const turn = (degrees: number) => (degrees / 180) * Math.PI;

// A round level surface.
export const pool = (
  on: Plot,
  [u, v, z]: Spot,
  r: number,
  hex: string,
  material?: Material,
) => {
  const rim = (i: number): Spot => [
    u + Math.cos((i / 12) * Math.PI * 2) * r,
    v + Math.sin((i / 12) * Math.PI * 2) * r,
    z,
  ];
  for (let i = 0; i < 12; i++)
    on.face([[u, v, z], rim(i), rim(i + 1)], [0, 0, 1], hex, material);
};

// A round pipe that runs east, as wide as `r0` where it starts and `r1` where
// it ends.
export const pipe = (
  on: Plot,
  [u, v, z]: Spot,
  long: number,
  [r0, r1]: readonly [number, number],
  hex: string,
) => {
  for (let i = 0; i < 10; i++) {
    const at = (k: number, end: 0 | 1): Spot => {
      const r = end ? r1 : r0;
      const angle = (k / 10) * Math.PI * 2;
      return [u + end * long, v + Math.cos(angle) * r, z + Math.sin(angle) * r];
    };
    const mid = ((i + 0.5) / 10) * Math.PI * 2;
    on.face(
      [at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 1)],
      [0, Math.cos(mid), Math.sin(mid)],
      hex,
    );
  }
};

// A hollow dish seen from any side. It looks `way` round from east to south
// and `up` from level, both in degrees; its back stands on `at`.
export const dish = (
  on: Plot,
  [u, v, z]: Spot,
  r: number,
  {
    way = 45,
    up = 40,
    sides = 12,
  }: { way?: number; up?: number; sides?: number },
  hex: string,
  back: string,
) => {
  const [a, b] = [turn(way), turn(up)];
  const axis: Spot = [
    Math.cos(a) * Math.cos(b),
    Math.sin(a) * Math.cos(b),
    Math.sin(b),
  ];
  const side: Spot = [-Math.sin(a), Math.cos(a), 0];
  const top: Spot = [
    -Math.cos(a) * Math.sin(b),
    -Math.sin(a) * Math.sin(b),
    Math.cos(b),
  ];
  const at = (angle: number, far: number, deep: number): Spot => {
    const [c, s] = [Math.cos(angle) * far, Math.sin(angle) * far];
    return [0, 1, 2].map(
      (k) => [u, v, z][k] + axis[k] * deep + side[k] * c + top[k] * s,
    ) as unknown as Spot;
  };
  // How deep the bowl is at each ring.
  const RINGS = [0, 0.55, 1].map((k) => [k * r, k * k * r * 0.34] as const);
  for (const [lift, turned, colour] of [
    [0, -1, back],
    [0.02, 1, hex],
  ] as const)
    for (let i = 0; i < sides; i++) {
      const [p, q] = [i, i + 1].map((k) => (k / sides) * Math.PI * 2);
      RINGS.slice(1).forEach(([far, deep], k) => {
        const [near, low] = RINGS[k];
        const spots = near
          ? [
              at(p, near, low + lift),
              at(q, near, low + lift),
              at(q, far, deep + lift),
              at(p, far, deep + lift),
            ]
          : [at(0, 0, lift), at(p, far, deep + lift), at(q, far, deep + lift)];
        on.face(spots, axis.map((n) => n * turned) as unknown as Spot, colour);
      });
    }
  // What it gathers on, held before its middle.
  const eye = at(0, 0, r * 0.75);
  for (const angle of [90, 210, 330])
    on.beam(at(turn(angle), r * 0.8, r * 0.24), eye, 0.02, STEEL);
  on.beam(eye, at(0, 0, r * 0.75 + 0.06), 0.07, DARK);
};
