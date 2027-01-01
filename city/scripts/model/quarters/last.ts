import { WINDOW, type Material } from "@/scene/modelFormat";
import type { Spot } from "../solids";
import { dish, pool, turn } from "./shapes";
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
  type Own,
  type Plot,
} from "./kit";

// Game tech, Internet of Things, satellite, quantum technologies and
// blockchain.

// Game tech: green halls, to play in and to watch.

const JADE = "#5fa08a";
const PINE = "#3d6e5d";
const MINT = "#d5e4dc";

const arena = (on: Plot) => {
  const SIDES = 20;
  const at = (i: number, k: number, z: number): Spot => {
    const way = (i / SIDES) * Math.PI * 2;
    return [
      0.98 + Math.cos(way) * 0.88 * k,
      0.98 + Math.sin(way) * 0.72 * k,
      z,
    ];
  };
  const band = (
    [k0, z0]: readonly [number, number],
    [k1, z1]: readonly [number, number],
    out: number,
    hex: (i: number) => string,
    material?: Material,
  ) => {
    for (let i = 0; i < SIDES; i++) {
      const way = ((i + 0.5) / SIDES) * Math.PI * 2;
      on.face(
        [at(i, k0, z0), at(i + 1, k0, z0), at(i + 1, k1, z1), at(i, k1, z1)],
        [Math.cos(way) * out, Math.sin(way) * out, out < 1 ? 0.8 : 0],
        hex(i),
        material,
      );
    }
  };
  const mast = (u: number, v: number) => {
    on.beam([u, v, 0], [u, v, 1.15], 0.06, DARK);
    on.box(u - 0.14, v - 0.03, 0.28, 0.06, 1.12, 0.2, DARK);
    for (let i = 0; i < 2; i++)
      on.pane(
        "south",
        [u - 0.12 + i * 0.125, v + 0.03, 1.14],
        0.11,
        0.16,
        LIT,
        WINDOW,
      );
  };
  mast(0.2, 0.3);
  mast(1.74, 0.2);
  // The stands, the field in them, and then the wall about it all.
  band([0.56, 0.1], [0.92, 0.56], -1, (i) => (i % 2 ? JADE : MINT));
  for (let i = 0; i < SIDES; i++)
    on.face(
      [[0.98, 0.98, 0.1], at(i, 0.56, 0.1), at(i + 1, 0.56, 0.1)],
      [0, 0, 1],
      LEAF,
    );
  on.beam([0.98, 0.62, 0.11], [0.98, 1.34, 0.11], 0.024, PALE);
  band([0.9, 0], [0.94, 0.24], 1, () => MINT);
  band([0.94, 0.24], [0.97, 0.42], 1, (i) => (i % 2 ? GLASS : LIT), WINDOW);
  band([0.97, 0.42], [1, 0.6], 1, () => JADE);
  band([0.92, 0.6], [1, 0.6], 0.01, () => PINE);
  on.box(0.84, 1.62, 0.28, 0.12, 0, 0.26, PINE);
  on.pane("south", [0.9, 1.74, 0], 0.16, 0.2, LIT, WINDOW);
  mast(0.24, 1.72);
};

const arcade = (on: Plot) => {
  on.box(0.2, 0.2, 1.4, 1.2, 0, 1.0, MINT);
  on.pane("south", [0.28, 1.4, 0.06], 1.24, 0.5, DARK);
  // Machines to play on, seen from the street.
  const SHOWS = [GLASS, "#e58fb0", LIT, "#a9d98c"];
  SHOWS.forEach((hex, i) => {
    const u = 0.34 + i * 0.3;
    on.box(u, 1.41, 0.2, 0.06, 0, 0.44, [BRICK, GOLD, JADE, "#5d7fb5"][i]);
    on.pane("south", [u + 0.03, 1.47, 0.24], 0.14, 0.13, hex, WINDOW);
    on.box(u, 1.47, 0.2, 0.06, 0.14, 0.05, DARK);
  });
  on.box(0.16, 1.36, 1.48, 0.1, 0.64, 0.26, PINE);
  for (let i = 0; i < 9; i++)
    on.disc(
      "south",
      [0.24 + i * 0.165, 1.47, 0.77],
      0.045,
      i % 2 ? LIT : GOLD,
      {
        sides: 6,
        material: WINDOW,
      },
    );
  // A heart out of squares.
  const HEART = [".x.x.", "xxxxx", "xxxxx", ".xxx.", "..x.."];
  on.pane("east", [1.6, 0.34, 0.2], 0.76, 0.66, DARK);
  HEART.forEach((row, i) =>
    [...row].forEach((spot, k) => {
      if (spot === "x")
        on.pane(
          "east",
          [1.61, 0.42 + k * 0.12, 0.74 - i * 0.115],
          0.11,
          0.105,
          i + k < 2 ? "#f0b3a8" : "#d8452f",
          WINDOW,
        );
    }),
  );
  on.box(0.14, 0.14, 1.52, 1.32, 1.0, 0.1, JADE);
  // The stick, and two buttons.
  on.box(0.34, 0.34, 1.1, 0.9, 1.1, 0.16, PINE);
  on.post(0.74, 0.74, 0.2, 1.26, 0.06, DARK, 12);
  on.beam([0.74, 0.74, 1.3], [0.82, 0.7, 1.84], 0.1, STEEL);
  const ball: [number, number] = [0.83, 0.69];
  on.ring(...ball, [0.09, 1.78], [0.19, 1.88], "#d8452f", 10);
  on.ring(...ball, [0.19, 1.88], [0.19, 1.98], "#d8452f", 10);
  on.ring(...ball, [0.19, 1.98], [0.1, 2.1], "#d8452f", 10);
  on.ring(...ball, [0.1, 2.1], [0, 2.13], "#d8452f", 10);
  on.post(1.22, 0.62, 0.11, 1.26, 0.07, GOLD, 10);
  on.post(1.22, 0.98, 0.11, 1.26, 0.07, GLASS, 10);
};

// Internet of Things: olive sheds, for things that talk.

const OLIVE = "#90a04c";
const SEDGE = "#616d32";
const HUSK = "#e4e5cd";

const sensorHub = (on: Plot) => {
  const c = 0.95;
  on.ring(c, c, [0.72, 0], [0.72, 0.08], HUSK, 6);
  on.ring(c, c, [0.72, 0.08], [0.58, 0.08], HUSK, 6);
  on.ring(c, c, [0.6, 0.08], [0.6, 0.66], HUSK, 6);
  const far = 0.6 * Math.cos(turn(30));
  for (const way of [120, 60, 0]) {
    const [a, b] = [Math.cos(turn(way)), Math.sin(turn(way))];
    const at = (side: number, z: number): Spot => [
      c + a * (far + 0.01) - b * side,
      c + b * (far + 0.01) + a * side,
      z,
    ];
    const plate = (
      s: number,
      w: number,
      z: number,
      h: number,
      hex: string,
      lit = true,
    ) =>
      on.face(
        [at(s, z), at(s + w, z), at(s + w, z + h), at(s, z + h)],
        [a, b, 0],
        hex,
        lit ? WINDOW : undefined,
      );
    if (way === 60) {
      plate(-0.24, 0.13, 0.28, 0.24, LIT);
      plate(-0.07, 0.15, 0.08, 0.42, SEDGE, false);
      plate(0.12, 0.13, 0.28, 0.24, LIT);
    } else plate(-0.22, 0.44, 0.28, 0.24, GLASS);
  }
  on.ring(c, c, [0.6, 0.66], [0.7, 0.66], SEDGE, 6);
  on.ring(c, c, [0.7, 0.66], [0.7, 0.76], OLIVE, 6);
  on.ring(c, c, [0.7, 0.76], [0.14, 1.0], OLIVE, 6);
  // The mast, and what it sends out.
  on.ring(c, c, [0.1, 0.98], [0.035, 2.2], STEEL, 6);
  [
    [0.42, 1.35],
    [0.32, 1.65],
    [0.22, 1.92],
  ].forEach(([r, z], i) => {
    const hex = i % 2 ? GOLD : "#d9703f";
    // The far half of a hoop is seen from inside.
    on.ring(c, c, [r - 0.06, z + 0.07], [r - 0.06, z], hex, 12);
    on.ring(c, c, [r, z], [r, z + 0.07], hex, 12);
    on.ring(c, c, [r, z + 0.07], [r - 0.06, z + 0.07], hex, 12);
    for (const way of [20, 140, 260])
      on.beam(
        [c, c, z + 0.03],
        [
          c + Math.cos(turn(way)) * (r - 0.03),
          c + Math.sin(turn(way)) * (r - 0.03),
          z + 0.03,
        ],
        0.025,
        STEEL,
      );
  });
  on.dome(c, c, 0.08, 2.2, BRICK, 8);
  // Sensors out on the plot, each on its own line.
  for (const [u, v] of [
    [0.24, 1.7],
    [1.7, 1.7],
    [1.7, 0.24],
  ]) {
    on.beam([u, v, 0], [u, v, 0.34], 0.05, DARK);
    on.box(u - 0.09, v - 0.09, 0.18, 0.18, 0.34, 0.16, GOLD);
    on.pane("south", [u - 0.04, v + 0.09, 0.38], 0.08, 0.08, GLASS, WINDOW);
  }
};

const chipWorkshop = (on: Plot) => {
  on.box(0.2, 0.2, 1.5, 1.3, 0, 0.72, HUSK);
  on.windows("south", [0.3, 1.5, 0.28], 3, 0.32, 0.24, 0.28);
  on.pane("south", [1.34, 1.5, 0], 0.26, 0.5, SEDGE);
  on.windows("east", [1.7, 0.32, 0.28], 3, 0.4, 0.28, 0.28, LIT);
  on.box(0.12, 0.12, 1.66, 1.46, 0.72, 0.1, OLIVE);
  // The chip: legs on every side, and the dot that says which way round.
  const LEGS = [0, 1, 2, 3];
  for (const i of LEGS) {
    on.box(0.55 + i * 0.22, 0.28, 0.1, 0.14, 0.82, 0.1, GOLD);
    on.box(0.4, 0.44 + i * 0.2, 0.14, 0.1, 0.82, 0.1, GOLD);
  }
  on.box(0.52, 0.4, 0.86, 0.86, 0.86, 0.24, DARK);
  for (const i of LEGS) {
    on.box(0.55 + i * 0.22, 1.26, 0.1, 0.06, 0.92, 0.06, GOLD);
    on.box(0.55 + i * 0.22, 1.3, 0.1, 0.06, 0.82, 0.16, GOLD);
    on.box(1.38, 0.44 + i * 0.2, 0.06, 0.1, 0.92, 0.06, GOLD);
    on.box(1.42, 0.44 + i * 0.2, 0.06, 0.1, 0.82, 0.16, GOLD);
  }
  on.box(0.72, 0.6, 0.46, 0.46, 1.1, 0.03, STEEL);
  on.post(0.61, 1.16, 0.045, 1.1, 0.015, PALE, 8);
  on.bush(0.4, 1.74);
  on.bush(1.84, 1.74);
};

const glasshouse = (on: Plot) => {
  const [u0, u1, v0, v1] = [0.16, 1.3, 0.16, 1.06];
  const mid = (v0 + v1) / 2;
  on.box(u0, v0, u1 - u0, v1 - v0, 0, 0.18, HUSK);
  // Green stands behind the glass, low on its walls.
  on.pane("south", [u0, v1, 0.18], u1 - u0, 0.46, GLASS, WINDOW);
  on.pane("east", [u1, v0, 0.18], v1 - v0, 0.46, GLASS, WINDOW);
  for (let i = 0; i < 5; i++)
    on.face(
      [
        [u0 + 0.04 + i * 0.22, v1 + 0.015, 0.18],
        [u0 + 0.22 + i * 0.22, v1 + 0.015, 0.18],
        [u0 + 0.13 + i * 0.22, v1 + 0.015, 0.42 + (i % 2) * 0.1],
      ],
      [0, 1, 0],
      i % 2 ? LEAF : "#5f8a4c",
    );
  on.face(
    [
      [u1 + 0.008, v0, 0.64],
      [u1 + 0.008, v1, 0.64],
      [u1 + 0.008, mid, 1.04],
    ],
    [1, 0, 0],
    GLASS,
    WINDOW,
  );
  on.face(
    [
      [u0, v1, 0.64],
      [u1, v1, 0.64],
      [u1, mid, 1.04],
      [u0, mid, 1.04],
    ],
    [0, 1, 1],
    "#a5d2df",
    WINDOW,
  );
  on.face(
    [
      [u0, v0, 0.64],
      [u1, v0, 0.64],
      [u1, mid, 1.04],
      [u0, mid, 1.04],
    ],
    [0, -1, 1],
    "#a5d2df",
    WINDOW,
  );
  for (let i = 0; i < 5; i++) {
    const u = u0 + 0.02 + i * 0.275;
    on.beam([u, mid, 1.05], [u, v1 + 0.02, 0.65], 0.035, OLIVE);
    on.beam([u, v1 + 0.02, 0.65], [u, v1 + 0.02, 0.16], 0.035, OLIVE);
  }
  on.beam([u0, v1 + 0.02, 0.65], [u1 + 0.02, v1 + 0.02, 0.65], 0.04, OLIVE);
  on.beam([u0, mid, 1.05], [u1 + 0.02, mid, 1.05], 0.05, SEDGE);
  on.beam([u1 + 0.02, v0, 0.65], [u1 + 0.02, v1, 0.65], 0.04, OLIVE);
  on.pane("east", [u1 + 0.01, mid - 0.14, 0], 0.28, 0.58, SEDGE);
  // The tank, and a pipe along the beds.
  on.post(1.64, 0.4, 0.2, 0.14, 0.5, OLIVE, 10);
  for (const [u, v] of [
    [1.5, 0.52],
    [1.76, 0.52],
  ])
    on.box(u, v, 0.05, 0.05, 0, 0.16, DARK);
  on.beam([1.64, 0.6, 0.24], [1.64, 1.2, 0.24], 0.05, STEEL);
  on.beam([0.24, 1.2, 0.24], [1.66, 1.2, 0.24], 0.05, STEEL);
  for (let bed = 0; bed < 2; bed++) {
    const v = 1.28 + bed * 0.34;
    on.box(0.2, v, 1.52, 0.26, 0, 0.1, TIMBER);
    for (let i = 0; i < 6; i++)
      on.ring(
        0.33 + i * 0.25,
        v + 0.13,
        [0.09, 0.1],
        [0, 0.28],
        bed ? "#d9703f" : LEAF,
        5,
      );
  }
};

const fleetGarage = (on: Plot) => {
  on.box(0.14, 0.14, 1.7, 0.94, 0, 0.74, HUSK);
  for (let i = 0; i < 3; i++) {
    const u = 0.22 + i * 0.54;
    const open = i === 1;
    on.pane("south", [u, 1.08, 0], 0.44, 0.54, open ? DARK : "#b9c583");
    for (let k = 0; k < (open ? 1 : 4); k++)
      on.box(u, 1.08, 0.44, 0.02, open ? 0.48 : 0.1 + k * 0.12, 0.03, OLIVE);
    on.pane("south", [u + 0.17, 1.08, 0.59], 0.1, 0.09, LIT, WINDOW);
  }
  on.windows("east", [1.84, 0.26, 0.28], 2, 0.4, 0.26, 0.26);
  on.box(0.08, 0.08, 1.82, 1.06, 0.74, 0.1, OLIVE);
  on.box(0.2, 0.2, 1.58, 0.82, 0.84, 0.05, "#a9b766");
  on.beam([0.44, 0.5, 0.88], [0.44, 0.5, 1.3], 0.04, DARK);
  on.box(0.36, 0.42, 0.16, 0.16, 1.24, 0.1, BRICK);
  on.box(1.2, 0.36, 0.34, 0.3, 0.89, 0.14, STEEL);
  // The small carts that live here.
  const cart = (u: number, v: number, hex: string) => {
    on.box(u, v, 0.48, 0.3, 0.1, 0.22, hex);
    on.box(u - 0.01, v - 0.01, 0.34, 0.32, 0.32, 0.05, PALE);
    on.box(u + 0.38, v + 0.08, 0.1, 0.14, 0.32, 0.16, DARK);
    on.pane("east", [u + 0.48, v + 0.1, 0.38], 0.1, 0.07, GLASS, WINDOW);
    for (const k of [0.1, 0.38]) {
      on.disc("south", [u + k, v + 0.31, 0.1], 0.09, DARK, { sides: 8 });
      on.disc("south", [u + k, v + 0.32, 0.1], 0.04, STEEL, { sides: 6 });
    }
    on.beam([u + 0.06, v + 0.05, 0.36], [u + 0.06, v + 0.05, 0.62], 0.02, DARK);
    on.box(u + 0.02, v + 0.02, 0.1, 0.06, 0.58, 0.07, "#d8452f");
  };
  cart(0.84, 1.18, GOLD);
  cart(1.3, 1.56, "#d9703f");
};

// Satellite: one ear for the whole sky.

const DUSK = "#5a6f9a";
const NIGHT = "#3e4f73";
const CLOUD = "#dbe0e8";

const greatDish = (on: Plot) => {
  const [u, v] = [0.86, 0.86];
  on.ring(u, v, [0.72, 0], [0.72, 0.1], CLOUD, 16);
  on.ring(u, v, [0.72, 0.1], [0.5, 0.1], CLOUD, 16);
  on.ring(u, v, [0.52, 0.1], [0.52, 0.2], DARK, 16);
  on.ring(u, v, [0.52, 0.2], [0.36, 0.2], DUSK, 16);
  on.ring(u, v, [0.38, 0.2], [0.26, 0.7], DUSK, 10);
  on.ring(u, v, [0.26, 0.7], [0, 0.7], NIGHT, 10);
  on.windows("south", [0.78, 1.16, 0.3], 1, 0.3, 0.16, 0.2, LIT);
  // Its arms, and the weight that holds it level.
  on.box(0.5, 0.5, 0.3, 0.3, 0.9, 0.3, NIGHT);
  for (const [a, b] of [
    [0.36, -0.36],
    [-0.36, 0.36],
  ])
    on.beam(
      [u + a * 0.5, v + b * 0.5, 0.64],
      [u + a * 0.7, v + b * 0.7, 1.12],
      0.14,
      DUSK,
    );
  on.beam([u - 0.2, v - 0.2, 1.06], [u + 0.02, v + 0.02, 1.2], 0.3, NIGHT);
  dish(on, [u, v, 1.24], 0.88, { way: 45, up: 42, sides: 18 }, CLOUD, DUSK);
  // Where somebody listens.
  on.box(1.34, 1.42, 0.5, 0.4, 0, 0.42, CLOUD);
  on.windows("south", [1.4, 1.82, 0.16], 2, 0.2, 0.15, 0.16, LIT);
  on.windows("east", [1.84, 1.5, 0.16], 1, 0.2, 0.22, 0.16, LIT);
  on.box(1.3, 1.38, 0.58, 0.48, 0.42, 0.07, DUSK);
  on.bush(0.5, 1.76);
};

// Quantum technologies: what has to be kept colder than anything.

const MAGENTA = "#a05a90";
const DAMSON = "#6f3b63";
const PETAL = "#e6d3e1";

const glassCube = (on: Plot) => {
  const [a, b] = [0.24, 1.72];
  const wide = b - a;
  on.box(0.1, 0.1, 1.76, 1.76, 0, 0.1, PETAL);
  on.box(a - 0.04, a - 0.04, wide + 0.08, wide + 0.08, 0.1, 0.06, MAGENTA);
  // Its far walls, seen through the near ones.
  const [low, high] = [0.16, 1.72];
  on.pane("east", [a, a, low], wide, high - low, "#a9cfdc", WINDOW);
  on.pane("south", [a, a, low], wide, high - low, "#b9dae3", WINDOW);
  for (let i = 1; i < 4; i++) {
    const at = a + (wide / 4) * i;
    on.box(a, at - 0.015, 0.03, 0.03, low, high - low, PETAL);
    on.box(at - 0.015, a, 0.03, 0.03, low, high - low, PETAL);
  }
  // The cooler hangs from the roof, each plate colder than the last.
  const c = 1;
  const PLATES = [
    [0.44, 1.56],
    [0.38, 1.3],
    [0.32, 1.06],
    [0.25, 0.84],
    [0.18, 0.64],
  ];
  for (let i = PLATES.length - 1; i >= 0; i--) {
    const [r, z] = PLATES[i];
    if (i === PLATES.length - 1) {
      on.ring(c, c, [0.1, 0.34], [0.1, z], "#e0b65a", 10);
      on.ring(c, c, [0.1, 0.34], [0, 0.34], "#e0b65a", 10);
    }
    on.ring(c, c, [r, z], [r, z + 0.045], "#c98f35", 14);
    pool(on, [c, c, z + 0.045], r, "#e0b65a");
    const next = i ? PLATES[i - 1][1] : high;
    for (const way of [225, 135, 315, 45])
      on.beam(
        [
          c + Math.cos(turn(way)) * r * 0.78,
          c + Math.sin(turn(way)) * r * 0.78,
          z + 0.045,
        ],
        [
          c + Math.cos(turn(way)) * r * 0.78,
          c + Math.sin(turn(way)) * r * 0.78,
          next,
        ],
        0.025,
        GOLD,
      );
  }
  // The frame, and a gleam on each of the near panes.
  for (const [u, v] of [
    [b - 0.06, a],
    [a, b - 0.06],
    [b - 0.06, b - 0.06],
  ])
    on.box(u, v, 0.06, 0.06, low, high - low, MAGENTA);
  // No more than a frame on top, and what the cooler hangs from.
  const [out, long] = [a - 0.04, wide + 0.08];
  on.box(out, out, long, 0.1, high, 0.1, MAGENTA);
  on.box(out, out + 0.1, 0.1, long - 0.1, high, 0.1, MAGENTA);
  on.box(out + 0.1, c - 0.16, long - 0.2, 0.32, high, 0.07, DAMSON);
  on.post(c, c, 0.12, high + 0.07, 0.2, STEEL, 10);
  on.box(b - 0.06, out + 0.1, 0.1, long - 0.1, high, 0.1, MAGENTA);
  on.box(out + 0.1, b - 0.06, long - 0.2, 0.1, high, 0.1, MAGENTA);
  for (const [s, w] of [
    [0.12, 0.05],
    [0.22, 0.025],
  ]) {
    on.face(
      [
        [a + s, b, 1.1],
        [a + s + w, b, 1.1],
        [a + s + w + 0.3, b, 1.6],
        [a + s + 0.3, b, 1.6],
      ],
      [0, 1, 0],
      PALE,
    );
    on.face(
      [
        [b, a + 0.9 + s, 0.3],
        [b, a + 0.9 + s + w, 0.3],
        [b, a + 0.6 + s + w, 0.8],
        [b, a + 0.6 + s, 0.8],
      ],
      [1, 0, 0],
      PALE,
    );
  }
};

// Blockchain: bronze blocks, each holding on to the one before.

const BRONZE = "#b08040";
const UMBER = "#75532a";
const WHEAT = "#ead9bb";

const linkedCubes = (on: Plot) => {
  const SIZE = 0.45;
  const cube = (u: number, v: number, z: number, hex: string) => {
    if (z) on.box(u + 0.08, v + 0.08, SIZE - 0.16, SIZE - 0.16, 0, z, UMBER);
    on.box(u, v, SIZE, SIZE, z, SIZE, hex);
    for (const wall of ["south", "east"] as const) {
      const at = (k: number, up: number): Spot =>
        wall === "south"
          ? [u + k, v + SIZE, z + up]
          : [u + SIZE, v + k, z + up];
      on.pane(wall, at(0.06, 0.06), 0.33, 0.33, UMBER);
      on.disc(wall, at(SIZE / 2, SIZE / 2), 0.14, LIT, {
        off: 0.016,
        sides: 6,
        material: WINDOW,
      });
    }
    on.box(u + 0.08, v + 0.08, SIZE - 0.16, SIZE - 0.16, z + SIZE, 0.03, UMBER);
  };
  // From the top of the steps down to the next one to be linked. Two bars run
  // from each to the one above it.
  const step = (i: number): Spot => [
    0.06 + i * 0.475,
    1.485 - i * 0.475,
    i * 0.42,
  ];
  for (let i = 3; i >= 0; i--) {
    const [u, v, z] = step(i);
    cube(u, v, z, i % 2 ? WHEAT : BRONZE);
    if (i === 3) continue;
    const [over, back, up] = step(i + 1);
    for (const k of [0.1, 0.3])
      on.beam(
        [u + SIZE - 0.04, v + k * 0.6 + 0.02, z + 0.24 + k * 0.3],
        [over + 0.06 + k * 0.6, back + SIZE - 0.04, up + 0.1 + k * 0.3],
        0.07,
        STEEL,
      );
  }
  cube(1.4, 1.4, 0, BRONZE);
  on.bush(1.1, 1.75);
};

const patternHouse = (on: Plot) => {
  on.box(0.16, 0.16, 1.14, 0.78, 0, 0.7, WHEAT);
  on.windows("south", [0.26, 0.94, 0.26], 1, 0.3, 0.26, 0.3);
  on.windows("south", [0.94, 0.94, 0.26], 1, 0.3, 0.26, 0.3);
  on.pane("south", [0.6, 0.94, 0], 0.24, 0.46, UMBER);
  on.windows("east", [1.3, 0.34, 0.26], 1, 0.3, 0.42, 0.3, LIT);
  on.gable(0.1, 0.1, 1.26, 0.9, 0.7, 0.44, "u", BRONZE, WHEAT);
  // Cubes, cut out flat: six squares each, with the folds marked.
  const CELL = 0.235;
  const net = (
    u: number,
    v: number,
    squares: readonly (readonly [number, number])[],
    hex: string,
    other: string,
  ) =>
    squares.forEach(([a, b], i) =>
      on.box(
        u + a * CELL,
        v + b * CELL,
        CELL - 0.02,
        CELL - 0.02,
        0,
        0.025,
        i % 2 ? other : hex,
      ),
    );
  const CROSS = [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
    [1, 2],
  ] as const;
  net(0.12, 1.12, CROSS, BRONZE, "#cfa263");
  net(
    1.2,
    0.96,
    [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 2],
      [2, 2],
      [2, 3],
    ],
    BRICK,
    "#cf8377",
  );
  // And one that has been folded.
  on.box(1.5, 0.36, 0.36, 0.36, 0, 0.36, "#5f9a8a");
  on.pane("south", [1.53, 0.72, 0.03], 0.3, 0.3, "#8fbcae");
  on.pane("east", [1.86, 0.39, 0.03], 0.3, 0.3, "#8fbcae");
  on.bush(0.2, 1.84);
};

export const last: Readonly<Record<string, Own>> = {
  "game-tech": [arena, arcade],
  "internet-of-things": [sensorHub, chipWorkshop, glasshouse, fleetGarage],
  satellite: [greatDish],
  "quantum-technologies": [glassCube],
  blockchain: [linkedCubes, patternHouse],
};
