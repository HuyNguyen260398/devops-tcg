import { WATER, WINDOW, type Material } from "@/scene/modelFormat";
import type { Spot } from "../solids";
import {
  BRICK,
  DARK,
  GLASS,
  GOLD,
  LIT,
  PALE,
  SEA,
  STEEL,
  TIMBER,
  type Four,
  type Plot,
} from "./kit";

// Analytics, machine learning and AI, front-end web and mobile, and business
// applications.

const turn = (degrees: number) => (degrees / 180) * Math.PI;

// A round level surface.
const pool = (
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
const pipe = (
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

// Analytics: waterworks, for a lake of data.

const LAGOON = "#4e8fa0";
const DEPTH = "#386c7a";
const CHALK = "#d5dcd6";
const CONCRETE = "#b9bfba";

const dam = (on: Plot) => {
  const STEPS = 8;
  const at = (i: number, r: number, z: number): Spot => {
    const angle = turn((i / STEPS) * 90);
    return [0.08 + Math.cos(angle) * r, 0.08 + Math.sin(angle) * r, z];
  };
  // The rock it is held against, and the lake, up to just under the crest.
  on.box(0.04, 0.04, 1.3, 0.12, 0.82, 0.2, "#9a8f72");
  on.box(0.04, 0.04, 0.12, 1.3, 0.82, 0.2, "#9a8f72");
  for (let i = 0; i < STEPS; i++)
    on.face(
      [[0.08, 0.08, 0.82], at(i, 1.16, 0.82), at(i + 1, 1.16, 0.82)],
      [0, 0, 1],
      SEA,
      WATER,
    );
  on.box(0.3, 0.45, 0.16, 0.24, 0.82, 0.07, BRICK);
  for (let i = 0; i < STEPS; i++) {
    const out = at(i + 0.5, 1, 0);
    const away: Spot = [out[0] - 0.08, out[1] - 0.08, 0.35];
    const spills = i === 5;
    const top = spills ? 0.84 : 0.95;
    on.face(
      [
        at(i, 1.16, top),
        at(i + 1, 1.16, top),
        at(i + 1, 1.32, top),
        at(i, 1.32, top),
      ],
      [0, 0, 1],
      spills ? SEA : CONCRETE,
      spills ? WATER : undefined,
    );
    const wall = (from: number, to: number, hex: string, off = 0) =>
      on.face(
        [
          at(i, 1.32 + (1 - from / 0.95) * 0.26 + off, from),
          at(i + 1, 1.32 + (1 - from / 0.95) * 0.26 + off, from),
          at(i + 1, 1.32 + (1 - to / 0.95) * 0.26 + off, to),
          at(i, 1.32 + (1 - to / 0.95) * 0.26 + off, to),
        ],
        away,
        hex,
        spills ? WATER : undefined,
      );
    if (spills) {
      wall(0, 0.84, "#a9dbe8");
      // The water that has come down, on its way out.
      on.face(
        [
          at(i, 1.6, 0.01),
          at(i + 1, 1.6, 0.01),
          at(i + 1.3, 1.84, 0.01),
          at(i - 0.3, 1.84, 0.01),
        ],
        [0, 0, 1],
        SEA,
        WATER,
      );
    } else {
      wall(0, 0.48, CHALK);
      wall(0.48, 0.95, "#cbd3cd");
    }
  }
  for (const i of [5, 6])
    on.beam(at(i, 1.32, 0.95), at(i, 1.59, 0.05), 0.07, CONCRETE);
  // The gatehouse on the crest.
  on.box(1.04, 0.64, 0.34, 0.34, 0.95, 0.34, CHALK);
  on.windows("south", [1.1, 0.98, 1.05], 1, 0.3, 0.2, 0.16, LIT);
  on.windows("east", [1.38, 0.72, 1.05], 1, 0.3, 0.2, 0.16, LIT);
  on.gable(0.99, 0.59, 0.44, 0.44, 1.29, 0.24, "v", LAGOON, CHALK);
  on.bush(1.78, 1.05);
};

const pumpHouse = (on: Plot) => {
  const [c, r] = [0.78, 0.6];
  on.ring(c, c, [0.68, 0], [0.68, 0.1], CONCRETE, 16);
  on.ring(c, c, [0.68, 0.1], [r, 0.1], CONCRETE, 16);
  on.ring(c, c, [r, 0.1], [r, 0.95], CHALK, 16);
  for (let i = 0; i < 5; i++) {
    const [a, b] = [Math.cos(turn(i * 22.5)), Math.sin(turn(i * 22.5))];
    const at = (side: number, z: number): Spot => [
      c + a * r - b * side,
      c + b * r + a * side,
      z,
    ];
    on.face(
      [at(-0.07, 0.62), at(0.07, 0.62), at(0.07, 0.85), at(-0.07, 0.85)],
      [a, b, 0],
      LIT,
      WINDOW,
    );
  }
  on.ring(c, c, [0.68, 0.95], [0.68, 1.03], DEPTH, 16);
  on.ring(c, c, [0.68, 1.03], [0.16, 1.4], LAGOON, 16);
  on.ring(c, c, [0.16, 1.4], [0.16, 1.55], CHALK, 8);
  on.ring(c, c, [0.2, 1.55], [0, 1.7], DEPTH, 8);
  // Three pipes out of it, each on a cradle.
  [0.42, 0.84, 1.26].forEach((v, i) => {
    const hex = [LAGOON, "#d9703f", LAGOON][i];
    const from = c + Math.sqrt(Math.max(0, r * r - (v - c) ** 2)) - 0.06;
    on.box(1.62, v - 0.12, 0.1, 0.24, 0, 0.16, CONCRETE);
    pipe(on, [from, v, 0.3], 1.9 - from, [0.15, 0.15], hex);
    pipe(on, [1.46, v, 0.3], 0.07, [0.19, 0.19], DARK);
    on.disc("east", [1.53, v, 0.3], 0.19, DARK, { off: 0, sides: 10 });
    pipe(on, [1.53, v, 0.3], 0.37, [0.15, 0.15], hex);
    on.disc("east", [1.9, v, 0.3], 0.15, STEEL, { off: 0, sides: 10 });
    on.disc("east", [1.9, v, 0.3], 0.11, "#2f4750", { sides: 10 });
  });
  // The wheel that shuts them.
  on.box(0.68, 1.62, 0.06, 0.06, 0, 0.32, DARK);
  on.disc("south", [0.71, 1.68, 0.42], 0.17, BRICK, { sides: 10 });
  on.disc("south", [0.71, 1.69, 0.42], 0.11, CHALK, { sides: 10 });
  on.disc("south", [0.71, 1.7, 0.42], 0.04, BRICK, { sides: 6 });
  on.bush(1.6, 1.72);
};

const treatmentWorks = (on: Plot) => {
  on.box(0.15, 0.15, 0.85, 0.75, 0, 0.72, CHALK);
  on.pane("east", [1, 0.32, 0], 0.24, 0.44, DEPTH);
  on.windows("south", [0.24, 0.9, 0.38], 2, 0.36, 0.24, 0.22, LIT);
  on.gable(0.1, 0.1, 0.95, 0.85, 0.72, 0.4, "u", LAGOON, CHALK);
  const tank = (u: number, v: number, hex: string, way: number) => {
    on.ring(u, v, [0.47, 0], [0.47, 0.34], CONCRETE, 16);
    on.ring(u, v, [0.47, 0.34], [0.39, 0.34], CHALK, 16);
    pool(on, [u, v, 0.335], 0.4, hex, WATER);
    // The arm that goes round.
    const [a, b] = [Math.cos(way) * 0.43, Math.sin(way) * 0.43];
    on.beam([u - a, v - b, 0.42], [u + a, v + b, 0.42], 0.06, "#d9703f");
    on.post(u, v, 0.07, 0.34, 0.2, DARK, 8);
  };
  tank(1.43, 0.72, "#8d9a62", 0.5);
  // From the first, still murky, to the second.
  on.beam([1.05, 1.05, 0.15], [0.9, 1.2, 0.15], 0.14, STEEL);
  tank(0.62, 1.43, SEA, 2.3);
  on.beam([1.05, 1.58, 0.12], [1.35, 1.58, 0.12], 0.1, STEEL);
  on.box(1.35, 1.45, 0.34, 0.28, 0, 0.26, LAGOON);
  on.box(1.32, 1.42, 0.4, 0.34, 0.26, 0.05, DEPTH);
};

const gaugeTower = (on: Plot) => {
  on.box(0.3, 0.3, 1.1, 1.1, 0, 0.16, CONCRETE);
  on.box(0.4, 0.4, 0.9, 0.9, 0.16, 1.5, CHALK);
  on.pane("east", [1.3, 0.72, 0.16], 0.26, 0.42, DEPTH);
  on.windows("south", [0.53, 1.3, 0.3], 2, 0.38, 0.24, 0.3);
  const dial = (wall: "south" | "east") => {
    const spot = (along: number, z: number, off: number): Spot =>
      wall === "south"
        ? [0.85 + along, 1.3 + off, 1.2 + z]
        : [1.3 + off, 0.85 - along, 1.2 + z];
    on.disc(wall, spot(0, 0, 0), 0.38, DARK, { sides: 18 });
    on.disc(wall, spot(0, 0, 0.01), 0.33, "#f1ead8", {
      sides: 18,
      material: WINDOW,
    });
    // Green, amber and red, then the hand.
    for (let i = 0; i < 9; i++) {
      const angle = turn(210 - i * 30);
      const [a, b] = [Math.cos(angle), Math.sin(angle)];
      const at = (r: number, side: number) =>
        spot(a * r - b * side, b * r + a * side, 0.03);
      on.face(
        [at(0.23, -0.03), at(0.3, -0.03), at(0.3, 0.03), at(0.23, 0.03)],
        wall === "south" ? [0, 1, 0] : [1, 0, 0],
        i < 4 ? "#6f9b58" : i < 7 ? GOLD : "#d8452f",
      );
    }
    on.beam(spot(0, 0, 0.04), spot(0.15, 0.17, 0.04), 0.035, DARK);
    on.disc(wall, spot(0, 0, 0.05), 0.05, DARK, { sides: 8 });
  };
  dial("south");
  dial("east");
  on.box(0.33, 0.33, 1.04, 1.04, 1.66, 0.1, DEPTH);
  on.ring(0.85, 0.85, [0.7, 1.76], [0, 2.25], LAGOON, 4);
  // A staff that stands in a basin, to read how high the water is.
  on.box(1.42, 1.42, 0.46, 0.46, 0, 0.1, CONCRETE);
  on.face(
    [
      [1.47, 1.47, 0.105],
      [1.83, 1.47, 0.105],
      [1.83, 1.83, 0.105],
      [1.47, 1.83, 0.105],
    ],
    [0, 0, 1],
    SEA,
    WATER,
  );
  for (let i = 0; i < 5; i++)
    on.box(1.61, 1.61, 0.08, 0.08, 0.1 + i * 0.12, 0.12, i % 2 ? PALE : BRICK);
};

// Machine learning and AI: rose halls for study.

const ROSE = "#b85c7c";
const WINE = "#8a3f5a";
const SHELL = "#eddbdc";
const STONE = "#d8c3c6";

const academy = (on: Plot) => {
  on.box(0.08, 0.5, 1.84, 0.95, 0, 0.1, STONE);
  on.box(0.15, 0.58, 1.7, 0.78, 0.1, 0.6, SHELL);
  on.windows("south", [0.22, 1.36, 0.26], 2, 0.2, 0.13, 0.3, LIT);
  on.windows("south", [1.45, 1.36, 0.26], 2, 0.2, 0.13, 0.3, LIT);
  on.windows("east", [1.85, 0.68, 0.26], 3, 0.22, 0.14, 0.3, LIT);
  on.box(0.1, 0.53, 1.8, 0.88, 0.7, 0.09, ROSE);
  // The drum, and columns about it, all of it behind the porch.
  const [u, v] = [1, 0.89];
  on.ring(u, v, [0.45, 0.7], [0.45, 0.88], STONE, 12);
  on.ring(u, v, [0.45, 0.88], [0.3, 0.88], STONE, 12);
  on.ring(u, v, [0.31, 0.88], [0.31, 1.34], WINE, 12);
  for (let i = 0; i < 7; i++) {
    const angle = turn(-45 + i * 30);
    on.post(
      u + Math.cos(angle) * 0.39,
      v + Math.sin(angle) * 0.39,
      0.035,
      0.88,
      0.46,
      SHELL,
      6,
    );
  }
  on.ring(u, v, [0.46, 1.34], [0.46, 1.44], ROSE, 12);
  on.ring(u, v, [0.46, 1.44], [0.4, 1.44], ROSE, 12);
  // All of the dome is glass, between ribs.
  const CURVE = [0, 30, 58, 90].map((up): [number, number] => [
    up === 90 ? 0 : Math.cos(turn(up)) * 0.42,
    1.44 + Math.sin(turn(up)) * 0.46,
  ]);
  CURVE.slice(1).forEach((to, i) =>
    on.ring(u, v, CURVE[i], to, GLASS, 12, WINDOW),
  );
  for (let rib = 0; rib < 5; rib++) {
    const angle = turn(-30 + rib * 37.5);
    const at = ([r, z]: [number, number]): Spot => [
      u + Math.cos(angle) * (r + 0.005),
      v + Math.sin(angle) * (r + 0.005),
      z,
    ];
    CURVE.slice(1).forEach((to, i) =>
      on.beam(at(CURVE[i]), at(to), 0.03, SHELL),
    );
  }
  on.post(u, v, 0.05, 1.88, 0.18, GOLD, 8);
  // The way in.
  on.box(0.72, 1.36, 0.56, 0.14, 0.1, 0.66, SHELL);
  on.pane("south", [0.88, 1.5, 0.1], 0.24, 0.46, WINE);
  on.box(0.68, 1.36, 0.64, 0.18, 0.76, 0.09, ROSE);
  for (let i = 0; i < 2; i++)
    on.box(
      0.62 - i * 0.08,
      1.45 + i * 0.1,
      0.76 + i * 0.16,
      0.1,
      0,
      0.1 - i * 0.05,
      STONE,
    );
  on.bush(0.3, 1.7);
  on.bush(1.7, 1.7);
};

const lectureTheatre = (on: Plot) => {
  const C = 0.2;
  const STEPS = 7;
  const at = (i: number, r: number, z: number): Spot => {
    const angle = turn((i / STEPS) * 90);
    return [C + Math.cos(angle) * r, C + Math.sin(angle) * r, z];
  };
  // A storey of the fan: its roof from r0 out to r1, and the wall below.
  const tier = (
    r0: number,
    r1: number,
    z0: number,
    z1: number,
    roof: string,
    wall: string,
  ) => {
    for (let i = 0; i < STEPS; i++) {
      const [out] = [at(i + 0.5, 1, 0)];
      const away: Spot = [out[0] - C, out[1] - C, 0];
      on.face(
        r0
          ? [at(i, r0, z1), at(i, r1, z1), at(i + 1, r1, z1), at(i + 1, r0, z1)]
          : [at(i, 0, z1), at(i, r1, z1), at(i + 1, r1, z1)],
        [0, 0, 1],
        roof,
      );
      on.face(
        [at(i, r1, z0), at(i + 1, r1, z0), at(i + 1, r1, z1), at(i, r1, z1)],
        away,
        wall,
      );
    }
  };
  const lights = (r: number, z: number, h: number, hex: string) => {
    for (let i = 0; i < STEPS; i++) {
      if (r > 1.3 && i === 3) continue;
      const out = at(i + 0.5, 1, 0);
      // Chords: a pane's corners lie on the wall, a little off it.
      const on0 = (k: number, up: number): Spot => {
        const [p, q] = [at(i, r + 0.012, up), at(i + 1, r + 0.012, up)];
        return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, up];
      };
      on.face(
        [on0(0.2, z), on0(0.8, z), on0(0.8, z + h), on0(0.2, z + h)],
        [out[0] - C, out[1] - C, 0],
        hex,
        WINDOW,
      );
    }
  };
  tier(0, 0.62, 0.9, 1.45, ROSE, SHELL);
  lights(0.62, 1.05, 0.26, LIT);
  tier(0.62, 1.02, 0.6, 1, ROSE, SHELL);
  lights(1.02, 0.7, 0.2, LIT);
  tier(1.02, 1.42, 0.14, 0.68, ROSE, SHELL);
  lights(1.42, 0.3, 0.24, GLASS);
  // Aisles down the roof, like those between the seats inside.
  for (const i of [2, 5]) {
    on.beam(at(i, 0.1, 1.46), at(i, 0.6, 1.46), 0.05, WINE);
    on.beam(at(i, 0.64, 1.01), at(i, 1, 1.01), 0.05, WINE);
    on.beam(at(i, 1.04, 0.69), at(i, 1.4, 0.69), 0.05, WINE);
  }
  // The doors.
  const d = (k: number, z: number): Spot => {
    const [p, q] = [at(3, 1.435, z), at(4, 1.435, z)];
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, z];
  };
  on.face(
    [d(0.12, 0.14), d(0.88, 0.14), d(0.88, 0.52), d(0.12, 0.52)],
    [1, 1, 0],
    WINE,
  );
  tier(1.42, 1.56, 0.07, 0.14, STONE, "#c7b0b4");
  tier(1.56, 1.7, 0, 0.07, STONE, "#c7b0b4");
};

const senseHouse = (on: Plot) => {
  on.box(0.25, 0.25, 1.25, 1.35, 0, 1, SHELL);
  on.pane("south", [0.4, 1.6, 0], 0.26, 0.45, WINE);
  on.windows("south", [0.84, 1.6, 0.22], 1, 0.3, 0.46, 0.3);
  on.windows("south", [0.4, 1.6, 0.64], 2, 0.5, 0.3, 0.2, LIT);
  // The eye, from one corner of it to the other.
  const lid = (k: number): number => Math.sin((k / 8) * Math.PI) * 0.3;
  for (const [grow, off, hex, material] of [
    [1.16, 0.01, WINE, undefined],
    [1, 0.02, "#f0e9dc", WINDOW],
  ] as const)
    for (let k = 0; k < 8; k++) {
      const v = (n: number) => 0.925 + (n / 8 - 0.5) * 1.06 * grow;
      const at = (n: number, side: 1 | -1): Spot => [
        1.5 + off,
        v(n),
        0.52 + side * lid(n) * grow,
      ];
      // Its corners are points.
      on.face(
        [
          at(k, -1),
          at(k + 1, -1),
          ...(k < 7 ? [at(k + 1, 1)] : []),
          ...(k > 0 ? [at(k, 1)] : []),
        ],
        [1, 0, 0],
        hex,
        material,
      );
    }
  on.disc("east", [1.53, 0.925, 0.52], 0.23, "#4e8fa0", { sides: 14 });
  on.disc("east", [1.54, 0.925, 0.52], 0.12, "#2b3040", { sides: 12 });
  on.disc("east", [1.55, 0.86, 0.6], 0.05, PALE, { sides: 8 });
  on.box(0.18, 0.18, 1.39, 1.49, 1, 0.1, ROSE);
  // The horn, which hears as well as speaks.
  on.box(0.42, 0.72, 0.4, 0.4, 1.1, 0.16, TIMBER);
  on.post(0.62, 0.92, 0.04, 1.26, 0.24, GOLD, 8);
  pipe(on, [0.58, 0.92, 1.56], 0.4, [0.05, 0.13], GOLD);
  pipe(on, [0.98, 0.92, 1.56], 0.3, [0.13, 0.36], "#e0b45a");
  on.disc("east", [1.28, 0.92, 1.56], 0.36, "#e0b45a", { off: 0, sides: 10 });
  on.disc("east", [1.28, 0.92, 1.56], 0.28, "#9c6f2c", { sides: 10 });
  on.disc("east", [1.29, 0.92, 1.56], 0.12, "#5b3d1c", { sides: 10 });
  on.bush(1.76, 1.72);
};

const laboratory = (on: Plot) => {
  on.box(0.2, 0.2, 1.45, 1.45, 0, 1.15, "#e9e6e6");
  const FLASKS = [ROSE, "#6f9b58", "#4e8fa0", GOLD, "#8465a0"];
  // A shelf of flasks along a wall, each in front of a lit window.
  const shelf = (
    wall: "south" | "east",
    from: number,
    count: number,
    z: number,
    first: number,
  ) => {
    const spot = (along: number, up: number, off: number): Spot =>
      wall === "south"
        ? [from + along, 1.65 + off, z + up]
        : [1.65 + off, from + along, z + up];
    const out: Spot = wall === "south" ? [0, 1, 0] : [1, 0, 0];
    on.pane(wall, spot(0, 0, 0), count * 0.25 + 0.04, 0.36, LIT, WINDOW);
    for (let i = 0; i < count; i++) {
      const c = i * 0.25 + 0.145;
      const hex = FLASKS[(first + i) % FLASKS.length];
      if ((first + i) % 2) {
        on.face(
          [
            spot(c - 0.1, 0.03, 0.02),
            spot(c + 0.1, 0.03, 0.02),
            spot(c, 0.25, 0.02),
          ],
          out,
          hex,
        );
        on.pane(wall, spot(c - 0.025, 0.18, 0.02), 0.05, 0.13, hex);
      } else {
        on.disc(wall, spot(c, 0.12, 0.02), 0.09, hex, { off: 0, sides: 10 });
        on.pane(wall, spot(c - 0.025, 0.18, 0.02), 0.05, 0.13, hex);
      }
    }
    on.pane(wall, spot(-0.02, -0.04, 0.01), count * 0.25 + 0.08, 0.05, WINE);
  };
  shelf("south", 0.38, 4, 0.16, 0);
  shelf("south", 0.38, 4, 0.68, 3);
  shelf("east", 0.66, 3, 0.16, 1);
  shelf("east", 0.38, 4, 0.68, 2);
  on.pane("east", [1.65, 0.28, 0], 0.26, 0.5, WINE);
  on.box(0.14, 0.14, 1.57, 1.57, 1.15, 0.1, ROSE);
  // What draws the fumes off.
  for (const [u, v, h] of [
    [0.55, 0.5, 0.55],
    [0.9, 0.5, 0.42],
  ]) {
    on.post(u, v, 0.08, 1.25, h, STEEL, 8);
    on.ring(u, v, [0.14, 1.25 + h], [0, 1.37 + h], DARK, 8);
  }
  on.box(0.85, 0.95, 0.5, 0.42, 1.25, 0.2, STONE);
  on.pane("south", [0.92, 1.37, 1.29], 0.36, 0.1, DARK);
};

// Front-end web and mobile: what a visitor sees first, in yellow.

const HONEY = "#dcb35a";
const OCHRE = "#a97f35";
const CREAM = "#eee2c4";

const stage = (on: Plot) => {
  on.box(0.12, 0.12, 1.76, 1, 0, 0.2, "#c9ad78");
  on.box(0.2, 0.2, 1.6, 0.1, 0.2, 1.5, OCHRE);
  // The screen, with a page on it.
  on.pane("south", [0.3, 0.3, 0.34], 1.4, 1.14, DARK);
  on.pane("south", [0.35, 0.315, 0.39], 1.3, 1.04, LIT, WINDOW);
  on.pane("south", [0.35, 0.325, 1.26], 1.3, 0.17, "#4e8fa0");
  for (let i = 0; i < 3; i++)
    on.pane("south", [0.42 + i * 0.1, 0.335, 1.32], 0.06, 0.06, PALE);
  on.pane("south", [0.44, 0.325, 0.68], 0.55, 0.48, "#c7637f");
  on.face(
    [
      [0.47, 0.335, 0.7],
      [0.96, 0.335, 0.7],
      [0.74, 0.335, 1.02],
    ],
    [0, 1, 0],
    "#f0c9a0",
  );
  for (let i = 0; i < 4; i++)
    on.pane(
      "south",
      [1.08, 0.325, 1.08 - i * 0.12],
      i % 2 ? 0.32 : 0.46,
      0.06,
      "#8d8674",
    );
  on.pane("south", [0.44, 0.325, 0.47], 0.3, 0.12, "#6f9b58");
  // A roof only as deep as the players need.
  for (const u of [0.13, 1.79]) on.box(u, 0.4, 0.08, 0.08, 0.2, 1.5, CREAM);
  on.box(0.08, 0.12, 1.84, 0.4, 1.7, 0.1, HONEY);
  on.box(0.2, 0.18, 1.6, 0.26, 1.8, 0.07, OCHRE);
  for (let i = 0; i < 5; i++)
    on.pane("south", [0.3 + i * 0.3, 0.52, 1.72], 0.14, 0.06, LIT, WINDOW);
  // Benches.
  for (let row = 0; row < 3; row++)
    for (const u of [0.25, 1.08]) {
      const v = 1.25 + row * 0.24;
      on.box(u + 0.05, v + 0.02, 0.06, 0.06, 0, 0.06, DARK);
      on.box(u + 0.57, v + 0.02, 0.06, 0.06, 0, 0.06, DARK);
      on.box(u, v, 0.68, 0.1, 0.06, 0.05, TIMBER);
    }
};

const switchboard = (on: Plot) => {
  on.box(0.2, 0.3, 1.45, 1.15, 0, 1.05, CREAM);
  on.pane("east", [1.65, 0.45, 0], 0.28, 0.5, OCHRE);
  on.windows("east", [1.65, 0.9, 0.3], 1, 0.3, 0.36, 0.34, LIT);
  // The board, and the holes in it.
  on.pane("south", [0.3, 1.45, 0.16], 1.25, 0.8, "#5b4632");
  const hole = (col: number, row: number): Spot => [
    0.42 + col * 0.2,
    1.46,
    0.28 + row * 0.19,
  ];
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 6; col++)
      on.disc("south", hole(col, row), 0.05, GOLD, { sides: 6 });
  // Cables hang from one to another.
  for (const [from, to, hex] of [
    [[0, 3], [2, 2], "#d8452f"],
    [[1, 2], [4, 3], "#4e8fa0"],
    [[3, 1], [5, 2], "#6f9b58"],
    [[0, 1], [3, 2], "#e8e1d2"],
  ] as const) {
    const [a, b] = [hole(from[0], from[1]), hole(to[0], to[1])];
    const at = (k: number): Spot => [
      a[0] + (b[0] - a[0]) * k,
      1.5 + Math.sin(k * Math.PI) * 0.12,
      a[2] + (b[2] - a[2]) * k - Math.sin(k * Math.PI) * 0.26,
    ];
    for (let i = 0; i < 6; i++) on.beam(at(i / 6), at((i + 1) / 6), 0.035, hex);
  }
  on.gable(0.12, 0.22, 1.61, 1.31, 1.05, 0.45, "u", HONEY, CREAM);
  // An operator's stool.
  on.post(0.95, 1.74, 0.03, 0, 0.2, DARK, 6);
  on.ring(0.95, 1.74, [0.12, 0.2], [0.12, 0.25], BRICK, 10);
  on.ring(0.95, 1.74, [0.12, 0.25], [0, 0.25], BRICK, 10);
};

const phoneGallery = (on: Plot) => {
  on.box(0.12, 0.12, 1.76, 1.76, 0, 0.08, "#c9ad78");
  // All glass, in a thin frame.
  on.box(0.2, 0.2, 1.6, 0.85, 0.08, 1, CREAM);
  on.windows("south", [0.26, 1.05, 0.14], 5, 0.305, 0.27, 0.86);
  on.windows("east", [1.8, 0.26, 0.14], 2, 0.39, 0.34, 0.86);
  on.box(0.13, 0.13, 1.74, 1, 1.08, 0.1, HONEY);
  on.box(0.5, 0.4, 0.9, 0.4, 1.18, 0.08, OCHRE);
  const SCREENS = ["#4e8fa0", "#c7637f", LIT, "#6f9b58", "#8465a0"];
  SCREENS.forEach((hex, i) => {
    const u = 0.22 + i * 0.33;
    const v = i % 2 ? 1.34 : 1.52;
    on.box(u, v, 0.24, 0.2, 0.08, 0.2, OCHRE);
    on.box(u - 0.01, v + 0.06, 0.26, 0.06, 0.28, 0.52, "#39404d");
    on.pane("south", [u + 0.015, v + 0.12, 0.34], 0.21, 0.4, hex, WINDOW);
    on.pane("south", [u + 0.04, v + 0.13, 0.62], 0.1, 0.07, PALE);
    on.pane("south", [u + 0.04, v + 0.13, 0.52], 0.16, 0.04, PALE);
    on.disc("south", [u + 0.12, v + 0.13, 0.42], 0.035, PALE, { sides: 8 });
  });
};

const mapHouse = (on: Plot) => {
  on.box(0.3, 0.25, 1.2, 0.95, 0, 0.75, CREAM);
  on.pane("south", [0.78, 1.2, 0], 0.26, 0.45, OCHRE);
  on.windows("south", [0.4, 1.2, 0.28], 2, 0.72, 0.26, 0.28);
  on.windows("east", [1.5, 0.35, 0.28], 2, 0.42, 0.28, 0.28);
  on.gable(0.22, 0.17, 1.36, 1.11, 0.75, 0.42, "u", HONEY, CREAM);
  // The pin: a point, and a ball on it.
  on.ring(0.9, 0.72, [0.02, 1.14], [0.27, 1.66], "#d8452f", 12);
  on.ring(0.9, 0.72, [0.27, 1.66], [0.3, 1.8], "#d8452f", 12);
  on.ring(0.9, 0.72, [0.3, 1.8], [0.25, 1.97], "#d8452f", 12);
  on.ring(0.9, 0.72, [0.25, 1.97], [0.14, 2.07], "#d8452f", 12);
  on.ring(0.9, 0.72, [0.14, 2.07], [0, 2.1], "#d8452f", 12);
  const [a, b] = [Math.SQRT1_2, Math.SQRT1_2];
  for (let i = 0; i < 8; i++) {
    const at = (k: number): Spot => {
      const angle = (k / 8) * Math.PI * 2;
      const [x, y] = [Math.cos(angle) * 0.12, Math.sin(angle) * 0.12];
      return [0.9 + a * 0.31 - b * x, 0.72 + b * 0.31 + a * x, 1.8 + y];
    };
    on.face(
      [[0.9 + a * 0.31, 0.72 + b * 0.31, 1.8], at(i), at(i + 1)],
      [1, 1, 0],
      PALE,
    );
  }
  // The map, folded four times and not quite flat.
  const high = [0.05, 0.2, 0.05, 0.2, 0.05];
  const sheet = (i: number, k: number, v: number, off: number): Spot => [
    0.2 + (i + k) * 0.4,
    v,
    high[i] + (high[i + 1] - high[i]) * k + off,
  ];
  for (let i = 0; i < 4; i++) {
    const patch = (
      k0: number,
      k1: number,
      v0: number,
      v1: number,
      hex: string,
      off: number,
    ) =>
      on.face(
        [
          sheet(i, k0, v0, off),
          sheet(i, k1, v0, off),
          sheet(i, k1, v1, off),
          sheet(i, k0, v1, off),
        ],
        [0, 0, 1],
        hex,
      );
    patch(0, 1, 1.38, 1.9, i % 2 ? "#dfd3ae" : "#cdd6a8", 0);
    patch(0, 1, 1.62, 1.68, "#d9703f", 0.008);
    patch(0.35, 0.5, 1.38, 1.9, PALE, 0.006);
    if (i === 1) patch(0.55, 1, 1.72, 1.9, "#8fc3d6", 0.008);
    if (i === 2) patch(0, 0.3, 1.72, 1.9, "#8fc3d6", 0.008);
  }
  on.disc("south", [1.5, 1.66, 0.3], 0.07, "#d8452f", { sides: 8 });
  on.box(1.49, 1.65, 0.02, 0.02, 0.12, 0.13, DARK);
};

// Business applications: sage green, with the lights on late.

const SAGE = "#7f9a5f";
const IVY = "#566f3e";
const IVORY = "#e4e6d3";

const officeTower = (on: Plot) => {
  on.box(0.2, 0.2, 1.6, 1.6, 0, 0.42, IVORY);
  on.windows("south", [0.28, 1.8, 0.1], 2, 0.26, 0.2, 0.24, LIT);
  on.windows("south", [1.24, 1.8, 0.1], 2, 0.26, 0.2, 0.24, LIT);
  on.pane("south", [0.84, 1.8, 0], 0.32, 0.34, IVY);
  on.windows("east", [1.8, 0.32, 0.1], 5, 0.29, 0.2, 0.24, LIT);
  on.box(0.14, 0.14, 1.72, 1.72, 0.42, 0.07, SAGE);
  on.box(0.5, 0.5, 1, 1, 0.49, 1.46, IVORY);
  for (let floor = 0; floor < 5; floor++) {
    const z = 0.57 + floor * 0.28;
    const hex = floor % 2 ? LIT : GLASS;
    on.windows("south", [0.56, 1.5, z], 4, 0.23, 0.18, 0.19, hex);
    on.windows("east", [1.5, 0.56, z], 4, 0.23, 0.18, 0.19, hex);
  }
  // The top floor shines all round.
  on.box(0.44, 0.44, 1.12, 1.12, 1.95, 0.07, IVY);
  on.box(0.54, 0.54, 0.92, 0.92, 2.02, 0.28, IVORY);
  on.pane("south", [0.57, 1.46, 2.04], 0.86, 0.24, LIT, WINDOW);
  on.pane("east", [1.46, 0.57, 2.04], 0.86, 0.24, LIT, WINDOW);
  on.box(0.46, 0.46, 1.08, 1.08, 2.3, 0.08, SAGE);
  on.box(0.75, 0.75, 0.3, 0.3, 2.38, 0.1, IVY);
  on.bush(1.7, 1.9);
};

const callCentre = (on: Plot) => {
  on.box(0.2, 0.25, 1.5, 1.35, 0, 1.16, IVORY);
  for (const z of [0.12, 0.66]) {
    on.pane("south", [0.28, 1.6, z], 1.34, 0.4, GLASS, WINDOW);
    on.pane("east", [1.7, 0.33, z], 1.18, 0.4, GLASS, WINDOW);
    // A desk, a screen and somebody's chair, over and over.
    for (let i = 0; i < 4; i++) {
      on.pane("south", [0.33 + i * 0.33, 1.61, z + 0.1], 0.25, 0.04, TIMBER);
      on.pane(
        "south",
        [0.38 + i * 0.33, 1.615, z + 0.16],
        0.12,
        0.11,
        LIT,
        WINDOW,
      );
      on.pane("south", [0.52 + i * 0.33, 1.61, z], 0.06, 0.16, IVY);
    }
    for (let i = 0; i < 3; i++) {
      on.pane("east", [1.71, 0.4 + i * 0.37, z + 0.1], 0.28, 0.04, TIMBER);
      on.pane(
        "east",
        [1.715, 0.45 + i * 0.37, z + 0.16],
        0.13,
        0.11,
        LIT,
        WINDOW,
      );
      on.pane("east", [1.71, 0.61 + i * 0.37, z], 0.06, 0.16, IVY);
    }
  }
  on.box(0.13, 0.18, 1.64, 1.49, 1.16, 0.1, SAGE);
  // The headset.
  const arc = (k: number): Spot => {
    const angle = turn(180 - k * 22.5);
    return [0.95 + Math.cos(angle) * 0.46, 0.92, 1.62 + Math.sin(angle) * 0.42];
  };
  for (let k = 0; k < 8; k++) on.beam(arc(k), arc(k + 1), 0.11, DARK);
  for (const u of [0.38, 1.28]) {
    on.box(u, 0.76, 0.24, 0.32, 1.34, 0.36, DARK);
    on.box(u + 0.04, 1.08, 0.16, 0.03, 1.4, 0.24, SAGE);
  }
  on.beam([0.5, 1.1, 1.38], [0.86, 1.3, 1.31], 0.05, DARK);
  on.box(0.84, 1.24, 0.14, 0.12, 1.26, 0.12, BRICK);
};

const postRoom = (on: Plot) => {
  on.box(0.2, 0.2, 1.2, 1.55, 0, 0.95, IVORY);
  on.windows("south", [0.3, 1.75, 0.3], 3, 0.36, 0.24, 0.36);
  on.vault(0.14, 0.14, 1.32, 1.67, 0.95, 0.42, "u", SAGE, IVORY);
  // The envelope, as wide as the front.
  on.pane("east", [1.4, 0.36, 0.3], 1.2, 0.68, IVY);
  on.pane("east", [1.41, 0.4, 0.34], 1.12, 0.6, "#f0e6cf");
  for (const v of [0.4, 1.52])
    on.beam([1.425, v, 0.35], [1.425, 0.96, 0.66], 0.025, "#b9a98a");
  on.face(
    [
      [1.425, 0.4, 0.94],
      [1.425, 1.52, 0.94],
      [1.425, 0.96, 0.56],
    ],
    [1, 0, 0],
    "#dccba2",
  );
  on.disc("east", [1.43, 0.96, 0.62], 0.09, BRICK, { sides: 10 });
  // Two carts of post.
  const cart = (u: number, v: number, hex: string) => {
    for (const k of [0.04, 0.3])
      on.disc("east", [u + 0.27, v + k + 0.03, 0.07], 0.065, DARK, {
        sides: 8,
      });
    on.box(u, v, 0.28, 0.4, 0.08, 0.2, hex);
    on.box(u + 0.04, v + 0.04, 0.18, 0.14, 0.28, 0.1, "#f0e0bd");
    on.box(u + 0.06, v + 0.21, 0.17, 0.14, 0.28, 0.06, "#c9955d");
    on.beam([u + 0.14, v + 0.4, 0.26], [u + 0.14, v + 0.5, 0.42], 0.035, DARK);
  };
  cart(1.6, 0.35, "#d9703f");
  cart(1.6, 1.2, IVY);
};

const shopFronts = (on: Plot) => {
  const SHOPS = [
    { h: 1.15, wall: "#e6dcc0", hex: "#c7637f" },
    { h: 0.95, wall: IVORY, hex: SAGE },
    { h: 1.3, wall: "#d9dfe0", hex: "#4e8fa0" },
  ];
  SHOPS.forEach(({ h, wall, hex }, i) => {
    const u = 0.13 + i * 0.58;
    on.box(u, 0.3, 0.58, 1, 0, h, wall);
    on.pane("south", [u + 0.05, 1.3, 0.08], 0.3, 0.4, LIT, WINDOW);
    on.pane("south", [u + 0.39, 1.3, 0], 0.15, 0.44, IVY);
    on.pane("south", [u + 0.07, 1.31, 0.08], 0.11, 0.14, hex);
    on.pane("south", [u + 0.21, 1.31, 0.08], 0.1, 0.1, GOLD);
    on.windows(
      "south",
      [u + 0.08, 1.3, 0.74],
      2,
      0.24,
      0.16,
      h - 0.86 > 0.2 ? 0.24 : 0.14,
    );
    if (i === 2) on.windows("east", [u + 0.58, 0.42, 0.7], 3, 0.28, 0.18, 0.3);
    on.box(u - 0.02, 0.26, 0.62, 1.08, h, 0.09, hex);
    for (let k = 0; k < 4; k++)
      on.slope(
        u + 0.01 + k * 0.14,
        1.3,
        0.14,
        0.34,
        0.48,
        0.2,
        k % 2 ? PALE : hex,
      );
  });
  // What is set out on the pavement.
  on.box(0.25, 1.66, 0.3, 0.16, 0, 0.14, TIMBER);
  on.box(0.28, 1.68, 0.1, 0.11, 0.14, 0.05, "#d8452f");
  on.box(0.41, 1.68, 0.1, 0.11, 0.14, 0.05, "#6f9b58");
  on.box(1.5, 1.68, 0.24, 0.04, 0, 0.3, DARK);
  on.pane("south", [1.53, 1.72, 0.08], 0.18, 0.17, PALE);
};

export const data: Readonly<Record<string, Four>> = {
  analytics: [dam, pumpHouse, treatmentWorks, gaugeTower],
  "machine-learning-and-ai": [academy, lectureTheatre, senseHouse, laboratory],
  "front-end-web-and-mobile": [stage, switchboard, phoneGallery, mapHouse],
  "business-applications": [officeTower, callCentre, postRoom, shopFronts],
};
