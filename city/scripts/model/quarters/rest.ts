import { WINDOW } from "@/scene/modelFormat";
import type { Spot } from "../solids";
import { dish, pipe, turn } from "./shapes";
import {
  BRICK,
  DARK,
  GLASS,
  GOLD,
  LEAF,
  LIT,
  PALE,
  STEEL,
  TIMBER,
  type Four,
  type Plot,
} from "./kit";

// End user computing, customer enablement, migration and transfer, and media
// services.

// A wheel on the side of a cart that looks south.
const wheel = (on: Plot, u: number, v: number, r: number) => {
  on.disc("south", [u, v, r], r, DARK, { sides: 10 });
  on.disc("south", [u, v + 0.01, r], r * 0.45, STEEL, { sides: 8 });
};

// End user computing: brown offices, for desks that are somewhere else.

const UMBER = "#9a7b5f";
const COCOA = "#6f563f";
const LINEN = "#e6d9c8";

const twinTowers = (on: Plot) => {
  on.box(0.06, 0.34, 1.88, 1.2, 0, 0.1, LINEN);
  const tower = (u: number, h: number) => {
    on.box(u, 0.48, 0.58, 0.74, 0.1, h, LINEN);
    const floors = Math.round((h - 0.2) / 0.3);
    for (let i = 0; i < floors; i++) {
      const z = 0.2 + i * 0.3;
      on.pane("south", [u + 0.05, 1.22, z], 0.48, 0.19, GLASS, WINDOW);
      on.pane("east", [u + 0.58, 0.54, z], 0.62, 0.19, GLASS, WINDOW);
      // Somebody works late.
      on.pane(
        "south",
        [u + 0.05 + ((i * 2 + 1) % 3) * 0.16, 1.226, z],
        0.16,
        0.19,
        LIT,
        WINDOW,
      );
      on.pane(
        "east",
        [u + 0.586, 0.54 + (i % 3) * 0.2, z],
        0.2,
        0.19,
        LIT,
        WINDOW,
      );
    }
    on.box(u - 0.04, 0.44, 0.66, 0.82, h + 0.1, 0.1, UMBER);
    on.box(u + 0.14, 0.62, 0.3, 0.34, h + 0.2, 0.12, COCOA);
  };
  tower(0.1, 2.1);
  // The bridge from one to the other.
  on.box(0.68, 0.8, 0.64, 0.36, 1.16, 0.06, COCOA);
  on.box(0.68, 0.82, 0.64, 0.32, 1.22, 0.24, UMBER);
  on.pane("south", [0.72, 1.14, 1.26], 0.56, 0.15, LIT, WINDOW);
  on.box(0.68, 0.8, 0.64, 0.36, 1.46, 0.05, COCOA);
  tower(1.32, 1.65);
  on.box(0.72, 1.16, 0.56, 0.5, 0.42, 0.06, COCOA);
  for (const u of [0.76, 1.2]) on.post(u, 1.6, 0.025, 0, 0.42, DARK, 6);
  on.bush(0.3, 1.74);
  on.bush(1.7, 1.74);
};

const deskTerraces = (on: Plot) => {
  const level = (v: number, h: number) => {
    on.box(0.2, v, 1.5, 0.52, 0, h, LINEN);
    const z = h - 0.38;
    on.pane("south", [0.26, v + 0.52, z], 1.38, 0.3, GLASS, WINDOW);
    for (let i = 0; i < 4; i++) {
      const u = 0.31 + i * 0.34;
      on.box(u, v + 0.53, 0.25, 0.03, z, 0.11, TIMBER);
      on.pane("south", [u + 0.05, v + 0.54, z + 0.12], 0.15, 0.1, DARK);
      on.pane(
        "south",
        [u + 0.065, v + 0.546, z + 0.135],
        0.12,
        0.07,
        LIT,
        WINDOW,
      );
    }
    on.windows("east", [1.7, v + 0.1, z], 1, 0.3, 0.32, 0.26);
    on.box(0.14, v - 0.02, 1.62, 0.58, h, 0.07, UMBER);
  };
  level(0.16, 1.42);
  on.box(0.35, 0.28, 0.4, 0.24, 1.49, 0.14, COCOA);
  level(0.7, 0.94);
  for (const u of [0.3, 1.05]) on.box(u, 1.14, 0.55, 0.08, 1.01, 0.1, LEAF);
  level(1.24, 0.46);
  for (const u of [0.3, 1.05]) on.box(u, 1.68, 0.55, 0.08, 0.53, 0.1, LEAF);
};

const kiosk = (on: Plot) => {
  const c = 0.92;
  on.ring(c, c, [0.82, 0], [0.82, 0.07], LINEN, 8);
  on.ring(c, c, [0.82, 0.07], [0.5, 0.07], LINEN, 8);
  on.ring(c, c, [0.52, 0.07], [0.52, 1.05], UMBER, 8);
  // A screen on each of its sides, and a stool before it.
  [90, 45, 0].forEach((way, i) => {
    const [a, b] = [Math.cos(turn(way)), Math.sin(turn(way))];
    const far = 0.52 * Math.cos(turn(22.5));
    const at = (off: number, side: number, z: number): Spot => [
      c + a * (far + off) - b * side,
      c + b * (far + off) + a * side,
      z,
    ];
    const plate = (
      off: number,
      wide: number,
      z: number,
      h: number,
      hex: string,
      lit = false,
    ) =>
      on.face(
        [
          at(off, -wide, z),
          at(off, wide, z),
          at(off, wide, z + h),
          at(off, -wide, z + h),
        ],
        [a, b, 0],
        hex,
        lit ? WINDOW : undefined,
      );
    plate(0.01, 0.17, 0.46, 0.46, DARK);
    plate(0.02, 0.14, 0.5, 0.38, [GLASS, LIT, "#bfe0c8"][i], true);
    plate(0.03, 0.1, 0.74, 0.07, [LIT, BRICK, UMBER][i]);
    plate(0.03, 0.08, 0.58, 0.05, COCOA);
    on.post(c + a * 0.68, c + b * 0.68, 0.035, 0.07, 0.2, DARK, 6);
    on.post(c + a * 0.68, c + b * 0.68, 0.1, 0.27, 0.05, BRICK, 8);
  });
  on.ring(c, c, [0.5, 1.05], [0.78, 1.05], COCOA, 8);
  on.ring(c, c, [0.78, 1.05], [0.78, 1.13], LINEN, 8);
  on.ring(c, c, [0.78, 1.13], [0.14, 1.48], UMBER, 8);
  on.ring(c, c, [0.14, 1.48], [0.14, 1.58], COCOA, 8);
  on.dome(c, c, 0.14, 1.58, GOLD, 8);
  on.bush(1.72, 1.72);
};

const projectionBooth = (on: Plot) => {
  // The wall it is shown on.
  on.box(0.14, 0.14, 0.14, 1.72, 0, 1.55, COCOA);
  on.pane("east", [0.28, 0.24, 0.42], 1.52, 1.03, LINEN);
  on.pane("east", [0.29, 0.28, 0.46], 1.44, 0.95, "#9fd0dd", WINDOW);
  // Hills, and a sun over them.
  on.disc("east", [0.3, 1.25, 1.08], 0.16, LIT, {
    sides: 12,
    material: WINDOW,
  });
  const hill = (
    from: number,
    to: number,
    high: number,
    hex: string,
    off: number,
  ) =>
    on.face(
      [
        [0.3 + off, from, 0.46],
        [0.3 + off, to, 0.46],
        [0.3 + off, (from + to) / 2, high],
      ],
      [1, 0, 0],
      hex,
    );
  hill(0.28, 1.15, 1.05, "#6f9b88", 0.01);
  hill(0.8, 1.72, 0.9, LEAF, 0.02);
  for (let i = 0; i < 2; i++)
    for (let k = 0; k < 3; k++) {
      const [u, v] = [0.62 + i * 0.3, 0.3 + k * 0.52];
      on.box(u, v, 0.16, 0.38, 0, 0.14, BRICK);
      on.box(u + 0.13, v, 0.05, 0.38, 0.14, 0.14, BRICK);
    }
  // The booth, and the light out of it.
  on.box(1.36, 0.62, 0.5, 0.78, 0, 0.8, LINEN);
  on.pane("south", [1.5, 1.4, 0], 0.22, 0.48, COCOA);
  on.windows("east", [1.86, 0.74, 0.34], 2, 0.3, 0.22, 0.24, LIT);
  on.box(1.31, 0.57, 0.6, 0.88, 0.8, 0.08, UMBER);
  for (const [v, z] of [
    [0.28, 1.41],
    [0.28, 0.46],
    [1.72, 1.41],
    [1.72, 0.46],
  ])
    on.strand([1.3, 1, 1.05], [0.32, v, z], "#f6e7ad");
  on.box(1.42, 0.84, 0.36, 0.32, 0.88, 0.3, DARK);
  on.box(1.3, 0.93, 0.12, 0.14, 0.98, 0.14, STEEL);
  for (const u of [1.5, 1.7])
    on.disc("south", [u, 1.17, 1.28], 0.13, STEEL, { sides: 10 });
};

// Customer enablement: blue town houses, where somebody helps.

const AZURE = "#6aa3b8";
const INK = "#44707f";
const MILK = "#dde7e6";

const marketHall = (on: Plot) => {
  on.box(0.12, 0.12, 1.5, 1.14, 0, 0.62, MILK);
  for (let i = 0; i < 4; i++)
    on.pane("south", [0.24 + i * 0.35, 1.26, 0.08], 0.24, 0.42, INK);
  on.pane("east", [1.62, 0.5, 0], 0.38, 0.46, INK);
  on.box(0.08, 0.08, 1.58, 1.22, 0.62, 0.07, INK);
  // The arch is glass at its end.
  on.vault(0.12, 0.1, 1.5, 1.18, 0.69, 0.72, "u", AZURE, LIT, WINDOW);
  for (const way of [45, 90, 135])
    on.beam(
      [1.63, 0.69, 0.71],
      [
        1.63,
        0.69 + Math.cos(turn(way)) * 0.55,
        0.71 + Math.sin(turn(way)) * 0.66,
      ],
      0.035,
      INK,
    );
  on.box(0.3, 0.6, 1.14, 0.18, 1.38, 0.1, INK);
  // Stalls along the front, and one at the door.
  const WARES = ["#d8452f", GOLD, "#6f9b58"];
  for (let i = 0; i < 3; i++) {
    const u = 0.16 + i * 0.52;
    on.box(u, 1.46, 0.42, 0.24, 0, 0.2, TIMBER);
    for (let k = 0; k < 3; k++)
      on.box(
        u + 0.03 + k * 0.13,
        1.5,
        0.1,
        0.16,
        0.2,
        0.06,
        WARES[(i + k) % 3],
      );
    for (const x of [u + 0.02, u + 0.4])
      on.beam([x, 1.74, 0], [x, 1.74, 0.5], 0.025, DARK);
    for (let k = 0; k < 4; k++)
      on.slope(
        u + k * 0.105,
        1.4,
        0.105,
        0.38,
        0.5,
        0.18,
        k % 2 ? PALE : [BRICK, AZURE, GOLD][i],
      );
  }
};

const askPavilion = (on: Plot) => {
  const c = 0.95;
  on.ring(c, c, [0.86, 0], [0.86, 0.08], MILK, 12);
  on.ring(c, c, [0.86, 0.08], [0.5, 0.08], MILK, 12);
  on.ring(c, c, [0.62, 0.08], [0.62, 0.66], GLASS, 12, WINDOW);
  for (let i = 0; i < 6; i++) {
    const way = turn(-30 + i * 30);
    on.post(
      c + Math.cos(way) * 0.68,
      c + Math.sin(way) * 0.68,
      0.04,
      0.08,
      0.58,
      INK,
      6,
    );
  }
  on.ring(c, c, [0.6, 0.66], [0.84, 0.66], INK, 12);
  on.ring(c, c, [0.84, 0.66], [0.84, 0.78], AZURE, 12);
  on.ring(c, c, [0.84, 0.78], [0, 0.9], AZURE, 12);
  // The question, turned to whoever comes.
  const at = (side: number, z: number): Spot => [
    c + side * Math.SQRT1_2,
    c - side * Math.SQRT1_2,
    z,
  ];
  on.post(c, c, 0.2, 0.86, 0.08, INK, 10);
  on.beam(at(0, 0.94), at(0, 1.12), 0.18, GOLD);
  const HOOK = [172, 132, 92, 52, 12, -28, -62].map((way) =>
    at(Math.cos(turn(way)) * 0.3, 1.98 + Math.sin(turn(way)) * 0.3),
  );
  on.beam(at(0, 1.24), at(0, 1.6), 0.17, GOLD);
  on.beam(at(0, 1.55), HOOK[6], 0.17, GOLD);
  for (let i = HOOK.length - 1; i > 0; i--)
    on.beam(HOOK[i], HOOK[i - 1], 0.17, GOLD);
};

const school = (on: Plot) => {
  on.box(0.14, 0.16, 1.66, 0.72, 0, 0.78, MILK);
  on.windows("south", [0.22, 0.88, 0.28], 2, 0.24, 0.17, 0.32);
  on.windows("south", [1.22, 0.88, 0.28], 2, 0.26, 0.18, 0.32);
  on.windows("east", [1.8, 0.26, 0.28], 2, 0.28, 0.18, 0.32, LIT);
  on.gable(0.08, 0.08, 1.78, 0.88, 0.78, 0.42, "u", AZURE, MILK);
  // The tower over the door, and its bell.
  on.box(0.74, 0.6, 0.42, 0.42, 0, 1.3, MILK);
  on.pane("south", [0.84, 1.02, 0], 0.22, 0.42, BRICK);
  on.disc("south", [0.95, 1.03, 0.98], 0.13, INK, { sides: 12 });
  on.disc("south", [0.95, 1.04, 0.98], 0.1, LIT, { material: WINDOW });
  on.box(0.7, 0.56, 0.5, 0.5, 1.3, 0.06, INK);
  const posts = [
    [0.75, 0.61],
    [1.09, 0.61],
    [0.75, 0.95],
    [1.09, 0.95],
  ];
  on.box(posts[0][0], posts[0][1], 0.06, 0.06, 1.36, 0.36, MILK);
  on.ring(0.95, 0.81, [0.13, 1.44], [0.06, 1.62], GOLD, 8);
  on.ring(0.95, 0.81, [0.06, 1.62], [0.02, 1.72], GOLD, 8);
  for (const [u, v] of posts.slice(1))
    on.box(u, v, 0.06, 0.06, 1.36, 0.36, MILK);
  on.ring(0.95, 0.81, [0.39, 1.72], [0, 2.2], AZURE, 4);
  // The yard: a fence with a gate in it, and squares to hop on.
  for (let i = 0; i < 5; i++)
    on.box(
      0.34 + (i % 2) * 0.05,
      1.14 + i * 0.12,
      0.16,
      0.1,
      0,
      0.012,
      i % 2 ? GOLD : BRICK,
    );
  on.dome(1.44, 1.4, 0.09, 0.02, "#d9703f", 8);
  for (let i = 0; i < 9; i++) {
    if (i === 4) continue;
    on.box(0.14 + i * 0.2, 1.82, 0.05, 0.05, 0, 0.26, INK);
  }
  for (const u of [0.14, 1.14]) on.box(u, 1.83, 0.65, 0.03, 0.15, 0.05, INK);
  for (let i = 0; i < 4; i++)
    on.box(1.8, 1.06 + i * 0.2, 0.05, 0.05, 0, 0.26, INK);
  on.box(1.81, 1.06, 0.03, 0.8, 0.15, 0.05, INK);
};

const adviceHouse = (on: Plot) => {
  on.box(0.24, 0.24, 1.06, 1.1, 0, 0.14, INK);
  on.box(0.28, 0.28, 0.98, 1.02, 0.14, 1.36, MILK);
  for (const z of [0.62, 1.06]) {
    on.windows("south", [0.38, 1.3, z], 3, 0.3, 0.18, 0.3);
    on.windows("east", [1.26, 0.4, z], 3, 0.3, 0.18, 0.3, z > 1 ? LIT : GLASS);
  }
  on.pane("south", [0.28, 1.3, 0.52], 0.98, 0.05, AZURE);
  on.pane("east", [1.26, 0.28, 0.56], 1.02, 0.04, AZURE);
  on.box(0.2, 0.2, 1.14, 1.18, 1.5, 0.08, INK);
  on.ring(0.77, 0.79, [0.8, 1.58], [0.3, 1.9], AZURE, 4);
  on.ring(0.77, 0.79, [0.3, 1.9], [0, 1.94], INK, 4);
  on.box(0.4, 0.5, 0.14, 0.16, 1.66, 0.42, BRICK);
  // The door, and the brass plate beside it.
  on.pane("east", [1.26, 0.64, 0.14], 0.28, 0.4, BRICK);
  on.box(1.26, 0.56, 0.16, 0.44, 0, 0.14, PALE);
  on.box(1.42, 0.56, 0.14, 0.44, 0, 0.07, PALE);
  on.pane("east", [1.265, 1.02, 0.24], 0.2, 0.15, GOLD);
  on.pane("east", [1.275, 1.06, 0.33], 0.12, 0.02, COCOA);
  on.pane("east", [1.275, 1.06, 0.28], 0.12, 0.02, COCOA);
  const bench = (u: number, v: number) => {
    for (const k of [0.04, 0.42])
      on.box(u + 0.02, v + k, 0.16, 0.05, 0, 0.13, DARK);
    on.box(u, v, 0.05, 0.52, 0.17, 0.16, TIMBER);
    on.box(u, v, 0.22, 0.52, 0.13, 0.04, TIMBER);
  };
  bench(1.62, 0.12);
  bench(1.62, 1.14);
  on.bush(0.45, 1.64);
  on.bush(1.05, 1.64);
};

// Migration and transfer: orange yards, for things on the move.

const PAPAYA = "#cf7750";
const SIENNA = "#94512f";
const ALMOND = "#eddccb";
const TARMAC = "#8f8d88";

const airTerminal = (on: Plot) => {
  on.box(0.04, 1.06, 1.9, 0.86, 0, 0.02, TARMAC);
  for (let i = 0; i < 4; i++)
    on.box(0.16 + i * 0.46, 1.8, 0.24, 0.04, 0.02, 0.004, PALE);
  on.box(0.14, 0.24, 1.16, 0.6, 0, 0.62, ALMOND);
  on.windows("south", [0.2, 0.84, 0.16], 4, 0.27, 0.22, 0.36);
  on.windows("east", [1.3, 0.34, 0.16], 1, 0.3, 0.38, 0.36);
  // A roof like a pair of wings.
  const wing = (from: number, to: number, a: number, b: number) => {
    const at = (u: number, v: number, z: number): Spot => [u, v, z];
    on.face(
      [at(from, 0.1, a), at(to, 0.1, b), at(to, 1, b), at(from, 1, a)],
      [0, 0, 1],
      PAPAYA,
    );
    on.face(
      [
        at(from, 1, a),
        at(to, 1, b),
        at(to, 1, b - 0.07),
        at(from, 1, a - 0.07),
      ],
      [0, 1, 0],
      SIENNA,
    );
  };
  on.pane("south", [0.14, 0.84, 0.6], 1.16, 0.1, ALMOND);
  wing(0.02, 0.38, 1.02, 0.78);
  wing(0.38, 0.72, 0.78, 0.7);
  wing(0.72, 1.06, 0.7, 0.78);
  wing(1.06, 1.42, 0.78, 1.02);
  on.face(
    [
      [1.42, 0.1, 1.02],
      [1.42, 1, 1.02],
      [1.42, 1, 0.95],
      [1.42, 0.1, 0.95],
    ],
    [1, 0, 0],
    SIENNA,
  );
  // The little tower.
  on.ring(1.7, 0.3, [0.14, 0], [0.1, 1.2], ALMOND, 8);
  on.ring(1.7, 0.3, [0.1, 1.2], [0.24, 1.3], SIENNA, 8);
  on.ring(1.7, 0.3, [0.22, 1.3], [0.25, 1.54], GLASS, 8, WINDOW);
  on.ring(1.7, 0.3, [0.28, 1.54], [0, 1.68], PAPAYA, 8);
  on.post(1.7, 0.3, 0.015, 1.66, 0.24, DARK, 5);
  // The aeroplane: far wing, body, near wing.
  const [v, z] = [1.42, 0.26];
  const sheet = (spots: readonly Spot[], hex: string) =>
    on.face(spots, [0, 0, 1], hex);
  sheet(
    [
      [0.86, v, z],
      [1.2, v, z],
      [0.92, 1.1, z + 0.03],
      [0.76, 1.1, z + 0.03],
    ],
    PALE,
  );
  for (const u of [0.55, 1.4]) on.post(u, v, 0.05, 0.02, 0.12, DARK, 8);
  pipe(on, [0.16, v, z + 0.06], 0.34, [0.03, 0.13], PALE);
  pipe(on, [0.5, v, z], 0.9, [0.13, 0.13], PALE);
  pipe(on, [1.4, v, z], 0.2, [0.13, 0.1], PALE);
  pipe(on, [1.6, v, z], 0.1, [0.1, 0.04], PAPAYA);
  on.disc("east", [1.7, v, z], 0.04, PAPAYA, { off: 0, sides: 8 });
  for (let i = 0; i < 5; i++)
    on.pane("south", [0.62 + i * 0.16, v + 0.124, z + 0.03], 0.07, 0.05, DARK);
  on.face(
    [
      [0.16, v, z + 0.06],
      [0.46, v, z + 0.1],
      [0.24, v, z + 0.44],
      [0.1, v, z + 0.44],
    ],
    [0, 1, 0],
    PAPAYA,
  );
  on.face(
    [
      [0.16, v, z + 0.06],
      [0.46, v, z + 0.1],
      [0.24, v, z + 0.44],
      [0.1, v, z + 0.44],
    ],
    [0, -1, 0],
    PAPAYA,
  );
  sheet(
    [
      [0.86, v + 0.12, z - 0.03],
      [1.2, v + 0.12, z - 0.03],
      [0.9, 1.9, z + 0.02],
      [0.72, 1.9, z + 0.02],
    ],
    PALE,
  );
};

const houseMover = (on: Plot) => {
  // Where it stood.
  on.box(0.2, 0.14, 0.9, 0.46, 0, 0.03, "#b59a78");
  on.box(0.28, 0.22, 0.74, 0.3, 0.03, 0.012, "#8f7a5e");
  // The ramp it came down.
  on.face(
    [
      [1.16, 0.14, 0.3],
      [1.84, 0.14, 0.01],
      [1.84, 0.6, 0.01],
      [1.16, 0.6, 0.3],
    ],
    [0, 0, 1],
    TARMAC,
  );
  on.face(
    [
      [1.16, 0.6, 0.3],
      [1.84, 0.6, 0.01],
      [1.16, 0.6, 0.01],
    ],
    [0, 1, 0],
    ALMOND,
  );
  // The lorry, and the house on it.
  on.box(0.1, 0.86, 1.36, 0.8, 0.14, 0.1, DARK);
  for (const u of [0.3, 0.56, 1.24]) wheel(on, u, 1.67, 0.13);
  on.box(0.2, 0.92, 1.06, 0.68, 0.24, 0.6, ALMOND);
  on.windows("south", [0.3, 1.6, 0.44], 1, 0.3, 0.2, 0.24, LIT);
  on.windows("south", [0.98, 1.6, 0.44], 1, 0.3, 0.2, 0.24, LIT);
  on.pane("south", [0.64, 1.6, 0.24], 0.2, 0.42, SIENNA);
  on.windows("east", [1.26, 1.14, 0.5], 1, 0.3, 0.24, 0.22);
  on.gable(0.12, 0.84, 1.22, 0.84, 0.84, 0.46, "u", PAPAYA, ALMOND);
  on.box(0.36, 1.0, 0.14, 0.14, 1.06, 0.34, BRICK);
  // Straps hold it.
  for (const u of [0.56, 0.9])
    on.beam([u, 1.69, 0.2], [u, 1.69, 0.84], 0.03, GOLD);
  on.box(1.46, 0.92, 0.4, 0.68, 0.14, 0.56, PAPAYA);
  on.windows("south", [1.56, 1.6, 0.42], 1, 0.3, 0.2, 0.2);
  on.windows("east", [1.86, 1, 0.4], 1, 0.3, 0.52, 0.24);
  for (const v of [0.97, 1.43])
    on.pane("east", [1.86, v, 0.22], 0.12, 0.08, LIT, WINDOW);
  on.box(1.44, 0.9, 0.3, 0.72, 0.7, 0.05, SIENNA);
  wheel(on, 1.66, 1.61, 0.13);
};

const freightRamp = (on: Plot) => {
  on.box(0.12, 0.14, 1.3, 0.66, 0, 1.0, ALMOND);
  on.box(0.06, 0.08, 1.42, 0.78, 1.0, 0.1, SIENNA);
  on.box(0.3, 0.26, 0.4, 0.3, 1.1, 0.14, STEEL);
  on.windows("east", [1.42, 0.28, 0.5], 1, 0.3, 0.4, 0.26, LIT);
  // The dock, with two doors to it. One is open.
  on.box(0.12, 0.8, 1.3, 0.42, 0, 0.26, TARMAC);
  on.pane("south", [0.24, 0.8, 0.26], 0.44, 0.52, PAPAYA);
  for (let i = 0; i < 3; i++)
    on.pane("south", [0.24, 0.806, 0.38 + i * 0.13], 0.44, 0.02, SIENNA);
  on.pane("south", [0.86, 0.8, 0.26], 0.44, 0.52, DARK);
  on.pane("south", [0.86, 0.806, 0.66], 0.44, 0.12, PAPAYA);
  for (let i = 0; i < 2; i++)
    on.box(0.2 + i * 0.3, 0.9, 0.24, 0.24, 0.26, 0.22, "#c9955d");
  on.box(0.33, 0.92, 0.22, 0.2, 0.48, 0.18, "#b98449");
  for (let i = 0; i < 6; i++)
    on.pane("south", [0.12 + i * 0.217, 1.22, 0.16], 0.11, 0.1, GOLD);
  // The ramp down from its end.
  on.face(
    [
      [1.42, 0.8, 0.26],
      [1.94, 0.8, 0.01],
      [1.94, 1.22, 0.01],
      [1.42, 1.22, 0.26],
    ],
    [0, 0, 1],
    TARMAC,
  );
  on.face(
    [
      [1.42, 1.22, 0.26],
      [1.94, 1.22, 0.01],
      [1.42, 1.22, 0.01],
    ],
    [0, 1, 0],
    ALMOND,
  );
  on.box(1.54, 0.94, 0.16, 0.16, 0.2, 0.15, "#c9955d");
  // The van, its back to the dock.
  on.box(0.8, 1.3, 0.56, 0.42, 0.08, 0.56, PALE);
  on.box(0.8, 1.72, 0.56, 0.2, 0.08, 0.34, PAPAYA);
  on.face(
    [
      [0.8, 1.72, 0.62],
      [1.36, 1.72, 0.62],
      [1.36, 1.86, 0.42],
      [0.8, 1.86, 0.42],
    ],
    [0, 1, 0.7],
    GLASS,
    WINDOW,
  );
  on.pane("east", [1.36, 1.3, 0.3], 0.42, 0.1, PAPAYA);
  for (const u of [0.84, 1.22])
    on.pane("south", [u, 1.92, 0.2], 0.1, 0.08, LIT, WINDOW);
  for (const v of [1.44, 1.78]) {
    on.disc("east", [1.37, v, 0.1], 0.1, DARK, { sides: 10 });
    on.disc("east", [1.38, v, 0.1], 0.045, STEEL, { sides: 8 });
  }
};

const surveyHut = (on: Plot) => {
  on.box(0.16, 0.16, 0.92, 0.78, 0, 0.62, ALMOND);
  on.pane("east", [1.08, 0.26, 0], 0.24, 0.46, SIENNA);
  on.windows("east", [1.08, 0.62, 0.24], 1, 0.3, 0.22, 0.22, LIT);
  on.windows("south", [0.28, 0.94, 0.24], 2, 0.38, 0.28, 0.24);
  on.gable(0.1, 0.1, 1.04, 0.9, 0.62, 0.42, "v", PAPAYA, ALMOND);
  // The eye on three legs.
  const [u, v] = [1.52, 0.72];
  for (const way of [225, 345, 105])
    on.beam(
      [u + Math.cos(turn(way)) * 0.27, v + Math.sin(turn(way)) * 0.27, 0.02],
      [u, v, 0.78],
      0.045,
      TIMBER,
    );
  on.post(u, v, 0.1, 0.76, 0.05, DARK, 8);
  on.box(u - 0.09, v - 0.1, 0.18, 0.2, 0.81, 0.22, GOLD);
  on.box(u - 0.05, v + 0.1, 0.1, 0.14, 0.88, 0.1, DARK);
  on.disc("south", [u, v + 0.245, 0.93], 0.04, GLASS, { sides: 8 });
  // Plans, on a table.
  const table = [
    [0.34, 1.2],
    [1.16, 1.2],
    [0.34, 1.66],
    [1.16, 1.66],
  ];
  for (const [a, b] of table) on.box(a, b, 0.05, 0.05, 0, 0.36, TIMBER);
  on.box(0.3, 1.16, 0.95, 0.59, 0.36, 0.05, TIMBER);
  const sheet = (
    a: number,
    b: number,
    w: number,
    d: number,
    z: number,
    hex: string,
  ) =>
    on.face(
      [
        [a, b, z],
        [a + w, b, z],
        [a + w, b + d, z],
        [a, b + d, z],
      ],
      [0, 0, 1],
      hex,
    );
  sheet(0.38, 1.23, 0.72, 0.45, 0.418, "#3f6fa3");
  for (const [a, b, w, d] of [
    [0.46, 1.3, 0.4, 0.02],
    [0.46, 1.58, 0.4, 0.02],
    [0.46, 1.32, 0.02, 0.26],
    [0.84, 1.32, 0.02, 0.26],
    [0.64, 1.32, 0.02, 0.16],
    [0.94, 1.38, 0.1, 0.02],
    [0.94, 1.46, 0.1, 0.02],
  ])
    sheet(a, b, w, d, 0.424, PALE);
  on.box(1.12, 1.24, 0.08, 0.4, 0.41, 0.06, PALE);
  // The staff it is aimed at.
  for (let i = 0; i < 6; i++)
    on.box(1.62, 1.62, 0.07, 0.07, i * 0.16, 0.16, i % 2 ? PALE : BRICK);
};

// Media services: purple studios, for what is watched.

const PURPLE = "#8465a0";
const GRAPE = "#5b4374";
const ORCHID = "#e0d6e8";

const broadcastTower = (on: Plot) => {
  const [u, v] = [0.95, 0.95];
  on.box(0.35, 0.35, 1.2, 1.2, 0, 0.3, ORCHID);
  on.windows("south", [0.45, 1.55, 0.08], 4, 0.27, 0.19, 0.15, LIT);
  on.windows("east", [1.55, 0.45, 0.08], 4, 0.27, 0.19, 0.15, LIT);
  on.box(0.3, 0.3, 1.3, 1.3, 0.3, 0.07, GRAPE);
  on.ring(u, v, [0.3, 0.37], [0.13, 0.75], ORCHID, 10);
  on.ring(u, v, [0.13, 0.75], [0.09, 1.3], ORCHID, 10);
  on.ring(u, v, [0.09, 1.3], [0.4, 1.44], GRAPE, 14);
  on.ring(u, v, [0.4, 1.44], [0.44, 1.6], GLASS, 14, WINDOW);
  on.ring(u, v, [0.46, 1.6], [0.46, 1.66], PURPLE, 14);
  on.ring(u, v, [0.46, 1.66], [0.16, 1.8], PURPLE, 14);
  on.ring(u, v, [0.16, 1.8], [0.14, 1.92], LIT, 10, WINDOW);
  on.ring(u, v, [0.18, 1.92], [0.05, 2], GRAPE, 10);
  for (let i = 0; i < 4; i++)
    on.ring(
      u,
      v,
      [0.05 - i * 0.01, 2 + i * 0.13],
      [0.04 - i * 0.01, 2.13 + i * 0.13],
      i % 2 ? PALE : BRICK,
      6,
    );
  on.bush(0.5, 1.78);
  on.bush(1.78, 0.5);
};

const studio = (on: Plot) => {
  on.box(0.14, 0.14, 1.36, 1.2, 0, 1.0, ORCHID);
  on.vault(0.1, 0.1, 1.44, 1.28, 1.0, 0.3, "u", PURPLE, GRAPE);
  on.pane("east", [1.5, 0.3, 0], 0.5, 0.66, GRAPE);
  on.windows("east", [1.5, 1, 0.5], 1, 0.3, 0.22, 0.2, LIT);
  on.pane("east", [1.5, 0.42, 0.74], 0.26, 0.1, "#d8452f", WINDOW);
  // The clapper board on its front.
  on.box(0.3, 1.34, 1.0, 0.07, 0.1, 0.56, DARK);
  for (const [u, z, w] of [
    [0.38, 0.48, 0.5],
    [0.38, 0.34, 0.3],
    [0.38, 0.2, 0.44],
    [1, 0.2, 0.2],
  ])
    on.pane("south", [u, 1.41, z], w, 0.05, PALE);
  const bar = (rise: number, z: number) => {
    const at = (k: number, up: number): Spot => [
      0.3 + k,
      1.42,
      z + k * rise + up,
    ];
    for (let i = 0; i < 6; i++)
      on.face(
        [
          at(i / 6, 0),
          at((i + 1) / 6, 0),
          at((i + 1) / 6, 0.12),
          at(i / 6, 0.12),
        ],
        [0, 1, 0],
        i % 2 ? PALE : DARK,
      );
  };
  bar(0, 0.66);
  bar(0.22, 0.8);
  // Two lamps, turned to it.
  const lamp = (u: number, v: number) => {
    for (const way of [30, 150, 270])
      on.beam(
        [u + Math.cos(turn(way)) * 0.13, v + Math.sin(turn(way)) * 0.13, 0.015],
        [u, v, 0.42],
        0.025,
        DARK,
      );
    on.beam([u, v, 0.42], [u, v, 0.68], 0.03, DARK);
    on.box(u - 0.1, v - 0.08, 0.2, 0.18, 0.66, 0.22, GRAPE);
    on.pane("south", [u - 0.08, v + 0.1, 0.68], 0.16, 0.18, LIT, WINDOW);
    on.pane("east", [u + 0.1, v - 0.05, 0.69], 0.12, 0.14, STEEL);
  };
  lamp(1.74, 1.22);
  lamp(0.34, 1.78);
};

const filmWorks = (on: Plot) => {
  on.box(0.14, 0.2, 1.56, 1.2, 0, 1.0, ORCHID);
  on.box(0.08, 0.14, 1.68, 1.32, 1.0, 0.1, GRAPE);
  for (let i = 0; i < 3; i++)
    on.gable(0.14 + i * 0.52, 0.2, 0.52, 1.2, 1.1, 0.26, "v", PURPLE, ORCHID);
  on.windows("east", [1.7, 0.34, 0.5], 3, 0.34, 0.22, 0.3, LIT);
  on.pane("east", [1.7, 0.66, 0], 0.28, 0.4, GRAPE);
  // Two reels on the wall, and the film between them.
  const reel = (u: number, z: number) => {
    on.disc("south", [u, 1.41, z], 0.33, DARK, { sides: 16 });
    on.disc("south", [u, 1.42, z], 0.28, STEEL, { sides: 16 });
    for (let i = 0; i < 5; i++) {
      const way = turn(90 + i * 72);
      on.disc(
        "south",
        [u + Math.cos(way) * 0.17, 1.43, z + Math.sin(way) * 0.17],
        0.07,
        DARK,
        { sides: 8 },
      );
    }
    on.disc("south", [u, 1.43, z], 0.05, DARK, { sides: 8 });
  };
  const strip = (
    from: readonly [number, number],
    to: readonly [number, number],
  ) => on.beam([from[0], 1.43, from[1]], [to[0], 1.43, to[1]], 0.045, DARK);
  strip([0.52, 0.95], [1.32, 0.86]);
  reel(0.52, 0.62);
  reel(1.32, 0.53);
  // A length of it, rolled out over the ground.
  on.box(0.2, 1.6, 1.5, 0.26, 0, 0.02, DARK);
  for (let i = 0; i < 5; i++)
    on.box(
      0.26 + i * 0.29,
      1.65,
      0.22,
      0.16,
      0.02,
      0.006,
      [PALE, "#d9a7c0", GLASS][i % 3],
    );
};

const dishLawn = (on: Plot) => {
  on.box(0.08, 0.08, 1.84, 1.84, 0, 0.04, LEAF);
  on.box(0.78, 0.12, 0.44, 0.36, 0.04, 0.34, ORCHID);
  on.windows("south", [0.9, 0.48, 0.14], 1, 0.3, 0.2, 0.15, LIT);
  on.box(0.74, 0.08, 0.52, 0.44, 0.38, 0.06, GRAPE);
  const stand = (u: number, v: number, r: number, hex: string) => {
    on.ring(u, v, [0.2, 0.04], [0.16, 0.12], STEEL, 8);
    on.ring(u, v, [0.16, 0.12], [0, 0.12], STEEL, 8);
    on.ring(u, v, [0.08, 0.12], [0.06, 0.44], GRAPE, 8);
    dish(on, [u, v, 0.48], r, { way: 52, up: 42 }, hex, GRAPE);
  };
  stand(0.48, 0.66, 0.36, ORCHID);
  stand(1.42, 0.7, 0.36, "#bda6d0");
  stand(0.56, 1.42, 0.36, "#bda6d0");
  stand(1.42, 1.46, 0.36, ORCHID);
};

export const rest: Readonly<Record<string, Four>> = {
  "end-user-computing": [twinTowers, deskTerraces, kiosk, projectionBooth],
  "customer-enablement": [marketHall, askPavilion, school, adviceHouse],
  "migration-and-transfer": [airTerminal, houseMover, freightRamp, surveyHut],
  "media-services": [broadcastTower, studio, filmWorks, dishLawn],
};
