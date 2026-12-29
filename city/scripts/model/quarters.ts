import {
  WATER,
  WINDOW,
  type Material,
  type MeshData,
} from "@/scene/modelFormat";
import { solids, type Spot } from "./solids";

// The buildings of the second city's checked quarters (towns/aws/kinds.ts):
// for each quarter its landmark and three more, on a plot of 2x2 tiles from
// its top corner. The 3D and the drawn city are both made from them. Pieces go
// in from back to front, the order the drawn ones are painted in.

const PAVING = 0.06;

const GLASS = "#8fc3d6";
const LIT = "#f3dc9c";
const DARK = "#4d5563";
const STEEL = "#8fa3ad";
const PALE = "#e8e1d2";
const BRICK = "#b5564a";
const TIMBER = "#a8754a";
const LEAF = "#7fa865";
const SEA = "#7fc3d8";
const GOLD = "#d8a63f";

// The kit with heights counted from the paving, and a block's place before its
// height: u, v, how far along each, then from where and how high.
const plot = () => {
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
    face: (spots: readonly Spot[], out: Spot, hex: string) =>
      kit.face(spots.map(up), out, hex),
    water: (u: number, v: number, w: number, d: number) =>
      kit.flat({ u, v, z: PAVING + 0.005, w, d }, SEA, WATER),
    bush(u: number, v: number) {
      ring(u, v, [0.1, 0], [0.09, 0.12], LEAF, 6);
      ring(u, v, [0.09, 0.12], [0, 0.18], LEAF, 6);
    },
    build: kit.build,
  };
};
type Plot = ReturnType<typeof plot>;
type Four = readonly [
  landmark: (on: Plot) => void,
  one: (on: Plot) => void,
  two: (on: Plot) => void,
  three: (on: Plot) => void,
];

// Security: red roofs over pale stone and grey steel.

const RED = "#c65f4b";

const courthouse = (on: Plot) => {
  const stone = "#ece2cd";
  on.bush(1.85, 0.3);
  on.box(0.15, 0.15, 1.6, 1.7, 0, 0.1, "#d9cdb4");
  on.box(0.25, 0.25, 1.4, 1.5, 0.1, 0.08, "#e2d8c2");
  on.box(0.35, 0.35, 1, 1.3, 0.18, 0.95, stone);
  on.windows("east", [1.35, 0.5, 0.4], 4, 0.28, 0.12, 0.45);
  on.windows("south", [0.5, 1.65, 0.4], 3, 0.28, 0.12, 0.45);
  for (let i = 0; i < 5; i++)
    on.post(1.52, 0.42 + i * 0.29, 0.055, 0.18, 0.95, PALE);
  on.box(0.3, 0.3, 1.32, 1.4, 1.13, 0.12, "#e0d4ba");
  on.gable(0.3, 0.3, 1.32, 1.4, 1.25, 0.38, "u", BRICK, stone);
  on.pane("east", [1.62, 0.85, 1.32], 0.3, 0.12, GOLD);
  on.post(0.75, 1, 0.3, 1.4, 0.35, PALE, 12);
  on.dome(0.75, 1, 0.32, 1.75, "#5f9c8c");
  on.post(0.75, 1, 0.03, 2.05, 0.22, GOLD, 5);
  on.bush(1.85, 1.75);
};

const vault = (on: Plot) => {
  const steel = "#8f9aa6";
  const iron = "#76818d";
  on.box(0.2, 0.2, 1.6, 1.6, 0, 0.16, "#aeb4ba");
  on.box(0.3, 0.3, 1.4, 1.4, 0.16, 0.85, steel);
  for (let i = 0; i < 4; i++)
    on.pane("south", [0.45 + i * 0.3, 1.7, 0.35], 0.18, 0.5, iron);
  // The round door, and its wheel.
  const [y, z] = [1, 0.58];
  (
    [
      [0.4, "#d9dee2", 1.71],
      [0.32, "#aab3bb", 1.72],
      [0.1, GOLD, 1.74],
    ] as const
  ).forEach(([r, hex, u]) => {
    const rim = (i: number): Spot => {
      const angle = (i / 10) * Math.PI * 2;
      return [u, y + Math.cos(angle) * r, z + Math.sin(angle) * r];
    };
    for (let i = 0; i < 10; i++)
      on.face([[u, y, z], rim(i), rim(i + 1)], [1, 0, 0], hex);
  });
  [0, 1, 2].forEach((i) => {
    const angle = (i / 3) * Math.PI;
    const [a, b] = [Math.cos(angle) * 0.26, Math.sin(angle) * 0.26];
    on.strand([1.73, y - a, z - b], [1.73, y + a, z + b], DARK);
  });
  on.box(0.24, 0.24, 1.52, 1.52, 1.01, 0.12, RED);
  on.box(0.6, 0.6, 0.8, 0.8, 1.13, 0.22, iron);
};

const gatehouse = (on: Plot) => {
  const wall = "#d58a72";
  const booth = (u: number, v: number, w: number, d: number) => {
    on.box(u, v, w, d, 0, 0.45, PALE);
    on.pane("south", [u + 0.1, v + d, 0.18], 0.3, 0.18, GLASS, WINDOW);
    on.box(u - 0.05, v - 0.05, w + 0.1, d + 0.1, 0.45, 0.07, RED);
  };
  const tower = (v: number) => {
    on.box(0.25, v, 0.5, 0.5, 0, 1.25, wall);
    on.pane("east", [0.75, v + 0.17, 0.75], 0.16, 0.25, GLASS, WINDOW);
    on.pane("south", [0.4, v + 0.5, 0.75], 0.2, 0.25, GLASS, WINDOW);
    on.box(0.2, v - 0.05, 0.6, 0.6, 1.25, 0.14, RED);
  };
  tower(0.3);
  on.box(0.3, 0.8, 0.4, 0.4, 0.75, 0.3, "#e0a48f");
  tower(1.2);
  booth(1.1, 0.25, 0.5, 0.4);
  // The barrier.
  on.box(1.3, 0.85, 0.08, 0.08, 0, 0.35, DARK);
  for (let i = 0; i < 5; i++)
    on.box(1.31, 0.93 + i * 0.17, 0.05, 0.17, 0.28, 0.05, i % 2 ? PALE : RED);
  on.bush(1.7, 1.8);
};

const watchOffice = (on: Plot) => {
  on.box(0.25, 0.25, 1.1, 1.5, 0, 0.7, "#eadfcb");
  on.windows("east", [1.35, 0.4, 0.25], 4, 0.33, 0.22, 0.25);
  on.windows("south", [0.4, 1.75, 0.25], 3, 0.3, 0.2, 0.25);
  on.box(0.2, 0.2, 1.2, 1.6, 0.7, 0.08, RED);
  on.post(0.7, 0.75, 0.24, 0.78, 0.85, "#d9c7ac");
  on.ring(0.7, 0.75, [0.36, 1.63], [0.38, 1.9], GLASS, 8, WINDOW);
  on.ring(0.7, 0.75, [0.44, 1.9], [0, 2.1], RED, 8);
  on.box(0.95, 1.3, 0.03, 0.03, 0.78, 0.5, DARK);
  on.bush(1.65, 0.5);
  on.bush(1.65, 1.4);
};

// Compute: works in warm brick, and what feeds them.

const CLAY = "#dd9a63";
const RUST = "#9a6240";
const ORANGE = "#d9853f";

const powerStation = (on: Plot) => {
  const tower = (u: number, v: number) => {
    on.ring(u, v, [0.24, 1.3], [0, 1.3], "#8d8577", 12);
    on.ring(u, v, [0.36, 0], [0.25, 0.75], "#e4dccd", 12);
    on.ring(u, v, [0.25, 0.75], [0.29, 1.35], "#eae3d5", 12);
    on.ring(u, v, [0.262, 1.1], [0.281, 1.22], ORANGE, 12);
    on.ring(u, v, [0.29, 1.35], [0.22, 1.35], "#cfc5b4", 12);
  };
  tower(0.5, 0.5);
  tower(1.3, 0.45);
  on.post(1.82, 0.9, 0.07, 0, 1.75, BRICK);
  on.ring(1.82, 0.9, [0.075, 1.4], [0.075, 1.55], PALE, 8);
  on.box(0.2, 1, 1.5, 0.75, 0, 0.65, CLAY);
  on.gable(0.2, 1, 0.75, 0.75, 0.65, 0.25, "v", RUST, CLAY);
  on.gable(0.95, 1, 0.75, 0.75, 0.65, 0.25, "v", RUST, CLAY);
  on.windows("south", [0.3, 1.75, 0.2], 5, 0.28, 0.18, 0.3, LIT);
  on.windows("east", [1.7, 1.15, 0.2], 2, 0.3, 0.18, 0.3, LIT);
};

const turbineHall = (on: Plot) => {
  on.box(0.2, 0.3, 1.6, 1.15, 0, 0.6, "#e0b083");
  on.windows("south", [0.32, 1.45, 0.18], 5, 0.29, 0.2, 0.3, LIT);
  on.pane("east", [1.8, 0.7, 0], 0.35, 0.42, DARK);
  on.vault(0.2, 0.3, 1.6, 1.15, 0.6, 0.4, "u", "#b9c3c8", ORANGE);
  for (let i = 0; i < 3; i++)
    on.post(0.5 + i * 0.5, 1.72, 0.12, 0, 0.22, STEEL);
};

const solarField = (on: Plot) => {
  on.box(0.25, 0.2, 0.85, 0.45, 0, 0.4, PALE);
  on.windows("south", [0.35, 0.65, 0.12], 2, 0.35, 0.24, 0.18);
  on.box(0.2, 0.15, 0.95, 0.55, 0.4, 0.06, ORANGE);
  // A wind turbine.
  on.box(1.6, 0.45, 0.07, 0.07, 0, 1.5, PALE);
  for (let i = 0; i < 3; i++) {
    const angle = (0.25 + i / 3) * Math.PI * 2;
    const [y, z] = [Math.cos(angle), Math.sin(angle)];
    const spot = (r: number, side: number): Spot => [
      1.69,
      0.485 + y * r - z * side,
      1.5 + z * r + y * side,
    ];
    on.face(
      [spot(0, -0.035), spot(0, 0.035), spot(0.44, 0.008), spot(0.44, -0.008)],
      [1, 0, 0],
      "#ece7da",
    );
  }
  for (let row = 0; row < 2; row++)
    for (let col = 0; col < 2; col++) {
      const [u, v] = [0.2 + col * 0.55, 0.85 + row * 0.52];
      on.box(u + 0.21, v + 0.15, 0.06, 0.06, 0, 0.18, DARK);
      on.slope(u, v, 0.48, 0.38, 0.1, 0.28, "#46698f");
      on.slope(u + 0.225, v, 0.03, 0.38, 0.105, 0.28, "#9db7cf");
    }
  on.bush(1.6, 1.5);
};

const substation = (on: Plot) => {
  on.box(0.2, 0.2, 1.6, 1.6, 0, 0.05, "#d8cfbf");
  on.box(0.3, 0.3, 0.7, 0.6, 0.05, 0.5, CLAY);
  on.windows("south", [0.4, 0.9, 0.2], 2, 0.28, 0.18, 0.2, LIT);
  on.box(0.26, 0.26, 0.78, 0.68, 0.55, 0.07, RUST);
  for (const v of [0.4, 1.5]) {
    on.box(1.58, v, 0.06, 0.06, 0.05, 1.25, "#6d7a83");
    on.box(1.42, v + 0.01, 0.38, 0.04, 1.05, 0.04, "#6d7a83");
    on.box(1.46, v + 0.01, 0.3, 0.04, 1.22, 0.04, "#6d7a83");
  }
  for (const u of [0.45, 1.05]) {
    on.box(u, 1.2, 0.35, 0.35, 0.05, 0.35, STEEL);
    for (let i = 0; i < 3; i++)
      on.post(u + 0.08 + i * 0.1, 1.37, 0.03, 0.4, 0.2, BRICK, 5);
  }
  for (const [u, z] of [
    [1.44, 1.09],
    [1.76, 1.09],
    [1.48, 1.26],
    [1.72, 1.26],
  ] as const)
    on.strand([u, 0.42, z], [u, 1.52, z], DARK);
};

// Storage: yellow sheds under grey roofs.

const STRAW = "#e0bd68";
const OCHRE = "#d6ae52";
const SLATE = "#8a9aa3";

const warehouse = (on: Plot) => {
  on.box(0.15, 0.2, 1.45, 1.6, 0, 0.85, STRAW);
  on.windows("south", [0.3, 1.8, 0.5], 4, 0.32, 0.2, 0.18);
  for (let i = 0; i < 4; i++)
    on.gable(0.15, 0.2 + i * 0.4, 1.45, 0.4, 0.85, 0.28, "u", SLATE, OCHRE);
  on.box(1.6, 0.2, 0.14, 1.6, 0, 0.1, "#b8ab99");
  for (let i = 0; i < 4; i++) {
    const open = i === 1;
    on.pane(
      "east",
      [1.6, 0.28 + i * 0.4, 0.12],
      0.26,
      0.42,
      open ? LIT : "#6f7b84",
      open ? WINDOW : undefined,
    );
    on.box(1.6, 0.26 + i * 0.4, 0.12, 0.3, 0.56, 0.05, BRICK);
  }
  on.box(1.78, 0.5, 0.15, 0.15, 0, 0.14, "#5d7fb5");
  on.box(1.78, 0.7, 0.15, 0.15, 0, 0.14, RED);
  on.box(1.78, 0.6, 0.15, 0.15, 0.14, 0.14, TIMBER);
  on.box(1.78, 1.5, 0.15, 0.15, 0, 0.14, TIMBER);
};

const silos = (on: Plot) => {
  const tank = (u: number, v: number) => {
    on.ring(u, v, [0.3, 0], [0.3, 1.1], "#e4dccb");
    on.ring(u, v, [0.305, 0.5], [0.305, 0.6], OCHRE);
    on.ring(u, v, [0.32, 1.1], [0.05, 1.32], OCHRE);
  };
  tank(0.5, 0.5);
  on.box(0.48, 0.48, 0.72, 0.05, 1.32, 0.05, "#6d7a83");
  tank(1.15, 0.5);
  tank(0.5, 1.15);
  on.box(1.05, 1.05, 0.65, 0.6, 0, 0.45, STRAW);
  on.pane("south", [1.15, 1.65, 0], 0.25, 0.32, DARK);
  on.pane("east", [1.7, 1.2, 0.15], 0.3, 0.18, GLASS, WINDOW);
  on.box(1, 1, 0.75, 0.7, 0.45, 0.07, SLATE);
};

const coldStore = (on: Plot) => {
  const frost = "#c9dfe6";
  on.box(0.2, 0.25, 1.5, 1.4, 0, 0.8, frost);
  for (let i = 0; i < 9; i++)
    on.pane("south", [0.3 + i * 0.15, 1.65, 0.1], 0.04, 0.6, "#aeccd6");
  on.pane("east", [1.7, 0.55, 0], 0.45, 0.55, "#7fb0c4");
  on.pane("east", [1.71, 0.6, 0.05], 0.35, 0.45, "#e2eff3");
  on.box(0.15, 0.2, 1.6, 1.5, 0.8, 0.1, "#a9cfdc");
  for (let i = 0; i < 3; i++) {
    on.box(0.4 + i * 0.42, 0.5, 0.28, 0.28, 0.9, 0.18, "#c5ccd0");
    on.post(0.54 + i * 0.42, 0.64, 0.1, 1.08, 0.02, DARK);
  }
  for (let i = 0; i < 3; i++)
    on.box(1.78, 1.2 + i * 0.02, 0.16, 0.16, i * 0.12, 0.12, "#bfe1ea");
};

const depot = (on: Plot) => {
  on.box(0.2, 0.2, 1.1, 1, 0, 0.6, OCHRE);
  on.pane("south", [0.4, 1.2, 0], 0.3, 0.42, DARK);
  on.pane("south", [0.82, 1.2, 0], 0.3, 0.42, DARK);
  on.windows("east", [1.3, 0.4, 0.2], 2, 0.35, 0.2, 0.22);
  on.gable(0.15, 0.15, 1.2, 1.1, 0.6, 0.32, "v", "#a0603c", STRAW);
  on.box(1.6, 0.4, 0.2, 0.2, 0, 0.2, TIMBER);
  on.box(1.6, 0.65, 0.2, 0.2, 0, 0.2, TIMBER);
  on.box(1.6, 0.52, 0.2, 0.2, 0.2, 0.2, TIMBER);
  // Its truck.
  on.box(0.42, 1.42, 0.75, 0.3, 0.08, 0.34, PALE);
  on.box(1.19, 1.44, 0.22, 0.26, 0.06, 0.26, RED);
  on.pane("east", [1.41, 1.47, 0.18], 0.2, 0.1, GLASS);
  for (const u of [0.55, 0.95, 1.26]) on.box(u, 1.7, 0.1, 0.04, 0, 0.1, DARK);
};

// Databases: libraries under green copper.

const COPPER = "#4f9a86";
const SAGE = "#cddccf";

const library = (on: Plot) => {
  on.box(0.15, 0.15, 1.7, 1.7, 0, 0.12, "#d9cdb4");
  on.box(0.3, 0.3, 1.3, 1.3, 0.12, 0.85, SAGE);
  on.windows("east", [1.6, 0.42, 0.35], 4, 0.29, 0.16, 0.42, LIT);
  on.windows("south", [0.42, 1.6, 0.35], 4, 0.29, 0.16, 0.42, LIT);
  on.box(0.25, 0.25, 1.4, 1.4, 0.97, 0.1, PALE);
  on.ring(0.95, 0.95, [0.5, 1.07], [0.5, 1.32], PALE, 12);
  on.dome(0.95, 0.95, 0.5, 1.32, COPPER, 12);
  on.ring(0.95, 0.95, [0.1, 1.8], [0.1, 1.95], PALE, 8);
  on.ring(0.95, 0.95, [0.13, 1.95], [0, 2.1], COPPER, 8);
  // The steps, and three books by them.
  on.box(1.6, 0.75, 0.2, 0.4, 0.12, 0.06, PALE);
  [RED, "#5d7fb5", STRAW].forEach((hex, i) =>
    on.box(1.62, 1.58, 0.18, 0.24, 0.12 + i * 0.07, 0.06, hex),
  );
};

const archive = (on: Plot) => {
  const shelf = "#7d9c8d";
  on.bush(1.75, 0.35);
  on.box(0.3, 0.3, 1.3, 1.3, 0, 0.35, "#a9c3b4");
  on.pane("east", [1.6, 0.8, 0], 0.3, 0.26, DARK);
  for (let floor = 0; floor < 4; floor++) {
    const z = 0.35 + floor * 0.36;
    on.box(0.45, 0.45, 1, 1, z, 0.3, SAGE);
    for (let i = 0; i < 3; i++) {
      const lit = [(floor + i) % 3 === 0, (floor * 2 + i) % 3 === 0];
      const along = 0.53 + i * 0.31;
      on.pane(
        "east",
        [1.45, along, z + 0.07],
        0.23,
        0.17,
        lit[0] ? LIT : shelf,
        lit[0] ? WINDOW : undefined,
      );
      on.pane(
        "south",
        [along, 1.45, z + 0.07],
        0.23,
        0.17,
        lit[1] ? LIT : shelf,
        lit[1] ? WINDOW : undefined,
      );
    }
    on.box(0.41, 0.41, 1.08, 1.08, z + 0.3, 0.06, COPPER);
  }
};

const readingRoom = (on: Plot) => {
  const cream = "#e9dfca";
  on.box(0.2, 0.3, 1.4, 1.3, 0, 0.55, cream);
  on.windows("south", [0.32, 1.6, 0.14], 4, 0.32, 0.2, 0.28, LIT);
  on.pane("east", [1.6, 0.78, 0], 0.32, 0.42, TIMBER);
  on.box(0.45, 0.45, 0.18, 0.18, 0.7, 0.6, BRICK);
  on.gable(0.12, 0.22, 1.56, 1.46, 0.55, 0.55, "u", COPPER, cream);
  on.pane("east", [1.68, 0.8, 0.66], 0.3, 0.2, LIT, WINDOW);
  on.box(1.74, 0.35, 0.1, 0.4, 0, 0.12, TIMBER);
  on.box(1.74, 1.3, 0.1, 0.4, 0, 0.12, TIMBER);
};

const glassHall = (on: Plot) => {
  on.box(0.2, 0.2, 1.6, 1.6, 0, 0.08, "#ccd6d0");
  on.box(0.35, 0.4, 1.2, 1.2, 0.08, 0.45, "#a9d2dc");
  on.windows("south", [0.37, 1.6, 0.1], 4, 0.3, 0.26, 0.4);
  on.windows("east", [1.55, 0.42, 0.1], 4, 0.3, 0.26, 0.4);
  on.pane("south", [0.8, 1.61, 0.08], 0.3, 0.36, DARK);
  on.vault(0.35, 0.4, 1.2, 1.2, 0.53, 0.5, "v", "#a5d3dd", GLASS, WINDOW);
  on.bush(1.7, 1.7);
};

// Networking: violet stations and what leads away from them.

const VIOLET = "#8d78ad";
const LILAC = "#d8cbe6";

const station = (on: Plot) => {
  // The platform, and a train at it.
  on.box(1.35, 0.25, 0.45, 0.85, 0, 0.06, "#b8ab99");
  on.box(1.42, 0.35, 0.3, 0.65, 0.1, 0.26, RED);
  on.windows("east", [1.72, 0.4, 0.2], 3, 0.2, 0.13, 0.1, LIT);
  on.box(0.2, 0.2, 1.05, 1.6, 0, 0.55, "#c9b7d8");
  on.vault(0.2, 0.2, 1.05, 1.6, 0.55, 0.62, "v", VIOLET, LIT, WINDOW);
  on.pane("south", [0.35, 1.8, 0], 0.75, 0.4, LIT, WINDOW);
  // The clock tower.
  on.box(1.35, 1.2, 0.42, 0.42, 0, 1.7, "#ddd2e8");
  on.pane("east", [1.77, 1.28, 1.32], 0.26, 0.26, "#f6f1e6");
  on.pane("south", [1.43, 1.62, 1.32], 0.26, 0.26, "#f6f1e6");
  on.pane("east", [1.775, 1.395, 1.43], 0.03, 0.12, DARK);
  on.pane("south", [1.545, 1.625, 1.43], 0.03, 0.12, DARK);
  on.ring(1.56, 1.41, [0.33, 1.7], [0, 2.15], VIOLET, 4);
};

const busTerminal = (on: Plot) => {
  on.box(0.2, 0.2, 1.6, 0.5, 0, 0.6, LILAC);
  on.windows("south", [0.3, 0.7, 0.15], 5, 0.3, 0.22, 0.3);
  on.box(0.15, 0.15, 1.7, 0.6, 0.6, 0.07, VIOLET);
  for (const u of [0.3, 1.6]) on.box(u, 1, 0.05, 0.05, 0, 0.62, PALE);
  (
    [
      [1.02, ORANGE],
      [1.42, "#5fa08e"],
    ] as const
  ).forEach(([v, hex]) => {
    on.box(0.5, v, 0.95, 0.26, 0.04, 0.36, hex);
    on.pane("south", [0.55, v + 0.26, 0.2], 0.85, 0.12, GLASS, WINDOW);
    on.pane("east", [1.45, v + 0.04, 0.18], 0.18, 0.14, GLASS, WINDOW);
  });
  for (const u of [0.3, 1.6]) on.box(u, 1.65, 0.05, 0.05, 0, 0.62, PALE);
  // The canopy, open enough to show what stands under it.
  on.box(0.15, 0.88, 1.7, 0.42, 0.62, 0.06, LILAC);
  on.box(0.15, 1.56, 1.7, 0.2, 0.62, 0.06, LILAC);
};

const controlTower = (on: Plot) => {
  on.post(1.45, 0.45, 0.05, 0, 0.4, DARK, 6);
  on.ring(1.45, 0.45, [0.08, 0.4], [0.28, 0.6], PALE, 10);
  on.ring(1.45, 0.45, [0.28, 0.6], [0, 0.46], "#cfc8ba", 10);
  on.ring(0.75, 0.6, [0.24, 0], [0.17, 1.5], PALE, 10);
  on.ring(0.75, 0.6, [0.2, 1.5], [0.36, 1.68], VIOLET, 10);
  on.ring(0.75, 0.6, [0.36, 1.68], [0.42, 1.95], GLASS, 10, WINDOW);
  on.ring(0.75, 0.6, [0.46, 1.95], [0, 2.05], VIOLET, 10);
  on.box(0.735, 0.585, 0.03, 0.03, 2.03, 0.4, RED);
  on.box(0.25, 0.9, 1.4, 0.8, 0, 0.45, "#ddd2e8");
  on.windows("south", [0.35, 1.7, 0.15], 4, 0.33, 0.22, 0.18);
  on.box(0.2, 0.85, 1.5, 0.9, 0.45, 0.07, VIOLET);
};

const bridge = (on: Plot) => {
  const legs = [0.45, 1.4];
  const stays = (v: number) =>
    legs.forEach((u) =>
      [-0.34, -0.18, 0.18, 0.34].forEach((away) =>
        on.strand([u + 0.06, v, 1.35], [u + 0.06 + away, v, 0.5], "#c9bfd6"),
      ),
    );
  on.water(0.1, 0.1, 1.8, 1.8);
  legs.forEach((u) => on.box(u, 0.68, 0.12, 0.1, 0, 1.45, VIOLET));
  stays(0.73);
  for (const u of [0.1, 1.7]) on.box(u, 0.7, 0.2, 0.6, 0, 0.42, "#cdbd9f");
  on.box(0.1, 0.78, 1.8, 0.44, 0.42, 0.08, "#b8ab99");
  on.box(0.8, 0.88, 0.3, 0.2, 0.5, 0.14, STRAW);
  legs.forEach((u) => on.box(u, 0.78, 0.12, 0.44, 1.2, 0.1, VIOLET));
  legs.forEach((u) => on.box(u, 1.22, 0.12, 0.1, 0, 1.45, VIOLET));
  stays(1.33);
};

// Containers: a port.

const CRANE = "#d9624f";
const NAVY = "#5d7fb5";
const STACKS = [RED, NAVY, STRAW, "#5fa08e", ORANGE, VIOLET];

const quayCrane = (on: Plot) => {
  on.water(0.05, 0.05, 1.9, 0.55);
  // The ship.
  on.box(0.5, 0.12, 1.05, 0.42, 0, 0.16, "#39506e");
  on.box(0.6, 0.2, 0.4, 0.26, 0.16, 0.16, STRAW);
  on.box(1.1, 0.2, 0.36, 0.26, 0.16, 0.16, "#5fa08e");
  on.box(0.05, 0.6, 1.9, 0.08, 0, 0.08, "#a59a88");
  for (const v of [0.75, 1.3]) {
    for (const u of [0.55, 1.35]) on.box(u, v, 0.08, 0.08, 0, 1.35, CRANE);
    on.box(0.63, v, 0.72, 0.08, 0.6, 0.07, CRANE);
  }
  on.box(0.75, 0.25, 0.5, 0.2, 0.5, 0.18, NAVY);
  on.strand([0.98, 0.35, 1.35], [0.98, 0.35, 0.68], DARK);
  on.box(0.88, 0.05, 0.2, 1.75, 1.35, 0.12, CRANE);
  on.box(0.95, 1.05, 0.06, 0.06, 1.47, 0.7, CRANE);
  on.strand([0.98, 1.08, 2.15], [0.98, 0.1, 1.47], DARK);
  on.box(0.8, 1.15, 0.36, 0.3, 1.47, 0.25, PALE);
  on.strand([0.98, 1.08, 2.15], [0.98, 1.75, 1.47], DARK);
  (
    [
      [0.2, 1.5, 0, 3],
      [0.2, 1.5, 1, 2],
      [0.75, 1.55, 0, 1],
      [1.4, 1.55, 0, 0],
      [1.4, 1.55, 1, 3],
    ] as const
  ).forEach(([u, v, level, hex]) =>
    on.box(u, v, 0.5, 0.22, level * 0.2, 0.19, STACKS[hex]),
  );
};

const containerYard = (on: Plot) => {
  const heights = [
    [3, 2],
    [2, 3],
    [3, 1],
    [1, 2],
  ];
  heights.forEach((row, i) =>
    row.forEach((height, k) => {
      const [u, v] = [0.2 + k * 0.85, 0.25 + i * 0.43];
      for (let level = 0; level < height; level++) {
        const hex = STACKS[((i * 2 + k) * 5 + level * 2) % STACKS.length];
        on.box(u, v, 0.78, 0.28, level * 0.27, 0.26, hex);
        on.pane(
          "east",
          [u + 0.78, v + 0.13, level * 0.27 + 0.02],
          0.02,
          0.21,
          DARK,
        );
      }
    }),
  );
};

const gantryCrane = (on: Plot) => {
  const frame = (u: number) => {
    on.box(u, 0.45, 0.09, 0.09, 0, 1.15, NAVY);
    on.box(u, 1.4, 0.09, 0.09, 0, 1.15, NAVY);
    on.box(u, 0.45, 0.09, 1.04, 1.15, 0.1, NAVY);
  };
  frame(0.2);
  (
    [
      [0.5, RED],
      [0.82, "#5fa08e"],
      [1.14, STRAW],
    ] as const
  ).forEach(([v, hex]) => on.box(0.55, v, 0.8, 0.26, 0, 0.24, hex));
  on.box(0.6, 0.82, 0.72, 0.24, 0.5, 0.22, ORANGE);
  on.strand([0.96, 0.94, 1.1], [0.96, 0.94, 0.72], DARK);
  frame(1.65);
  on.box(0.8, 0.8, 0.32, 0.28, 1.09, 0.16, PALE);
  on.box(0.12, 0.85, 1.75, 0.18, 1.25, 0.14, NAVY);
};

const portOffice = (on: Plot) => {
  on.box(0.25, 0.3, 1.3, 1.1, 0, 0.5, "#dfe5ec");
  on.windows("south", [0.35, 1.4, 0.15], 4, 0.3, 0.2, 0.2);
  on.windows("east", [1.55, 0.42, 0.15], 3, 0.33, 0.2, 0.2);
  on.box(0.2, 0.25, 1.4, 1.2, 0.5, 0.06, NAVY);
  on.box(0.45, 0.45, 0.95, 0.8, 0.56, 0.39, "#d3dfee");
  on.pane("south", [0.52, 1.25, 0.65], 0.8, 0.18, GLASS, WINDOW);
  on.pane("east", [1.4, 0.53, 0.65], 0.64, 0.18, GLASS, WINDOW);
  on.box(0.4, 0.4, 1.05, 0.9, 0.95, 0.06, NAVY);
  on.box(0.6, 0.6, 0.03, 0.03, 1.01, 0.6, DARK);
  on.box(0.63, 0.6, 0.24, 0.015, 1.42, 0.16, RED);
  on.box(0.2, 1.6, 0.7, 0.25, 0, 0.23, RED);
  on.box(1, 1.6, 0.75, 0.25, 0, 0.23, STRAW);
};

const QUARTERS_OWN: Readonly<Record<string, Four>> = {
  "security-identity-and-compliance": [
    courthouse,
    vault,
    gatehouse,
    watchOffice,
  ],
  containers: [quayCrane, containerYard, gantryCrane, portOffice],
  compute: [powerStation, turbineHall, solarField, substation],
  storage: [warehouse, silos, coldStore, depot],
  databases: [library, archive, readingRoom, glassHall],
  "networking-and-content-delivery": [
    station,
    busTerminal,
    controlTower,
    bridge,
  ],
};

// By quarter, then by kind.
export const quarterMeshes = (): Readonly<
  Record<string, readonly MeshData[]>
> =>
  Object.fromEntries(
    Object.entries(QUARTERS_OWN).map(([quarter, four]) => [
      quarter,
      four.map((draw) => {
        const on = plot();
        draw(on);
        return on.build();
      }),
    ]),
  );
