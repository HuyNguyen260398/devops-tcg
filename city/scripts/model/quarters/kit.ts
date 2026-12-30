import { WATER, WINDOW, type Material } from "@/scene/modelFormat";
import { solids, type Spot } from "../solids";

// What the quarters' own buildings are made with (../quarters.ts).

const PAVING = 0.06;

export const GLASS = "#8fc3d6";
export const LIT = "#f3dc9c";
export const DARK = "#4d5563";
export const STEEL = "#8fa3ad";
export const PALE = "#e8e1d2";
export const BRICK = "#b5564a";
export const TIMBER = "#a8754a";
export const LEAF = "#7fa865";
export const SEA = "#7fc3d8";
export const GOLD = "#d8a63f";

// The kit with heights counted from the paving, and a block's place before its
// height: u, v, how far along each, then from where and how high.
interface Plate {
  readonly off?: number;
  readonly sides?: number;
  readonly material?: Material;
}

export const plot = () => {
  const kit = solids();
  const up = ([u, v, z]: Spot): Spot => [u, v, z + PAVING];
  const block = (
    u: number,
    v: number,
    w: number,
    d: number,
    z: number,
    h: number,
  ) => ({ u, v, w, d, z: z + PAVING, h });
  type Six = Parameters<typeof block>;

  const box = (...[u, v, w, d, z, h, hex]: [...Six, string]) =>
    kit.box(block(u, v, w, d, z, h), hex);
  const ring = (
    u: number,
    v: number,
    [r0, z0]: readonly [number, number],
    [r1, z1]: readonly [number, number],
    hex: string,
    sides = 12,
    material?: Material,
  ) =>
    kit.ring(
      { u, v },
      {
        from: { r: r0, z: z0 + PAVING },
        to: { r: r1, z: z1 + PAVING },
        sides,
        material,
      },
      hex,
    );
  const pane = (
    wall: "south" | "east",
    at: Spot,
    w: number,
    h: number,
    hex: string,
    material?: Material,
  ) => kit.pane(wall, up(at), w, h, hex, material);

  return {
    box,
    ring,
    pane,
    // A row of windows along a wall, `step` apart.
    windows(
      wall: "south" | "east",
      [u, v, z]: Spot,
      count: number,
      step: number,
      w: number,
      h: number,
      hex = GLASS,
    ) {
      for (let i = 0; i < count; i++) {
        const on = i * step;
        pane(
          wall,
          wall === "south" ? [u + on, v, z] : [u, v + on, z],
          w,
          h,
          hex,
          WINDOW,
        );
      }
    },
    post: (
      u: number,
      v: number,
      r: number,
      z: number,
      h: number,
      hex: string,
      sides?: number,
    ) => kit.post({ u, v }, r, z + PAVING, h, hex, sides),
    dome: (
      u: number,
      v: number,
      r: number,
      z: number,
      hex: string,
      sides?: number,
    ) => kit.dome({ u, v }, r, z + PAVING, hex, sides),
    gable: (
      ...[u, v, w, d, z, h, along, roof, wall]: [
        ...Six,
        "u" | "v",
        string,
        string,
      ]
    ) => kit.gable(block(u, v, w, d, z, h), along, roof, wall),
    vault: (
      ...[u, v, w, d, z, h, along, roof, wall, material]: [
        ...Six,
        "u" | "v",
        string,
        string,
        Material?,
      ]
    ) => kit.vault(block(u, v, w, d, z, h), along, roof, wall, material),
    slope: (...[u, v, w, d, z, h, hex]: [...Six, string]) =>
      kit.slope(block(u, v, w, d, z, h), hex),
    strand: (a: Spot, b: Spot, hex: string) =>
      kit.strand(up(a), up(b), 0.012, hex),
    face: (
      spots: readonly Spot[],
      out: Spot,
      hex: string,
      material?: Material,
    ) => kit.face(spots.map(up), out, hex, material),
    // A round plate on one of the walls in sight, by its middle. `off` is how
    // far it stands off the wall.
    disc(
      wall: "south" | "east",
      [u, v, z]: Spot,
      r: number,
      hex: string,
      { off = 0.01, sides = 12, material }: Plate = {},
    ) {
      const at = (along: number, h: number): Spot =>
        wall === "south"
          ? up([u + along, v + off, z + h])
          : up([u + off, v + along, z + h]);
      const rim = (i: number) => {
        const angle = ((i + 0.5) / sides) * Math.PI * 2;
        return at(Math.cos(angle) * r, Math.sin(angle) * r);
      };
      const out: Spot = wall === "south" ? [0, 1, 0] : [1, 0, 0];
      for (let i = 0; i < sides; i++)
        kit.face([at(0, 0), rim(i), rim(i + 1)], out, hex, material);
    },
    // A square bar from one spot to another, at any slant.
    beam(from: Spot, to: Spot, width: number, hex: string) {
      const [a, b] = [up(from), up(to)];
      const way = [0, 1, 2].map((k) => b[k] - a[k]);
      const flat = Math.hypot(way[0], way[1]);
      const long = Math.hypot(flat, way[2]);
      const side: Spot = flat ? [-way[1] / flat, way[0] / flat, 0] : [1, 0, 0];
      const top: Spot = flat
        ? [
            (-way[0] * way[2]) / flat / long,
            (-way[1] * way[2]) / flat / long,
            flat / long,
          ]
        : [0, 1, 0];
      const k = width / 2;
      const corner = (end: Spot, s: number, t: number) =>
        end.map(
          (n, i) => n + (side[i] * s + top[i] * t) * k,
        ) as unknown as Spot;
      const turned = (way: Spot, by: number) =>
        way.map((n) => n * by) as unknown as Spot;
      const sides: [Spot, readonly [number, number][]][] = [
        [
          turned(top, -1),
          [
            [-1, -1],
            [1, -1],
          ],
        ],
        [
          turned(side, -1),
          [
            [-1, -1],
            [-1, 1],
          ],
        ],
        [
          side,
          [
            [1, -1],
            [1, 1],
          ],
        ],
        [
          top,
          [
            [-1, 1],
            [1, 1],
          ],
        ],
      ];
      for (const [out, [p, q]] of sides)
        kit.face(
          [corner(a, ...p), corner(a, ...q), corner(b, ...q), corner(b, ...p)],
          out,
          hex,
        );
      const ends = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ] as const;
      kit.face(
        ends.map(([s, t]) => corner(b, s, t)),
        way as unknown as Spot,
        hex,
      );
      kit.face(
        ends.map(([s, t]) => corner(a, s, t)),
        way.map((n) => -n) as unknown as Spot,
        hex,
      );
    },
    water: (u: number, v: number, w: number, d: number) =>
      kit.flat({ u, v, z: PAVING + 0.005, w, d }, SEA, WATER),
    bush(u: number, v: number) {
      ring(u, v, [0.1, 0], [0.09, 0.12], LEAF, 6);
      ring(u, v, [0.09, 0.12], [0, 0.18], LEAF, 6);
    },
    build: kit.build,
  };
};
export type Plot = ReturnType<typeof plot>;
export type Four = readonly [
  landmark: (on: Plot) => void,
  one: (on: Plot) => void,
  two: (on: Plot) => void,
  three: (on: Plot) => void,
];
