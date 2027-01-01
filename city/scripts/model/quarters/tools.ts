import { WINDOW } from "@/scene/modelFormat";
import type { Spot } from "../solids";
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

// Management, cloud financial management, developer tools and application
// integration.

// Management: ochre roofs, and what watches over a town.

const AMBER = "#d8a23c";
const SAND = "#ead9b0";
const BROWN = "#8a6a45";

const observatory = (on: Plot) => {
  on.bush(0.3, 0.35);
  on.ring(1, 1, [0.85, 0], [0.85, 0.3], SAND, 16);
  on.ring(1, 1, [0.85, 0.3], [0, 0.3], "#d9c48f", 16);
  on.ring(1, 1, [0.6, 0.3], [0.56, 1.15], PALE, 16);
  for (let i = 0; i < 5; i++) {
    const angle = ((i * 22.5 + 0) / 180) * Math.PI;
    const [a, b] = [Math.cos(angle), Math.sin(angle)];
    const at = (side: number, z: number): Spot => [
      1 + a * 0.6 - b * side,
      1 + b * 0.6 + a * side,
      z,
    ];
    on.face(
      [at(-0.06, 0.5), at(0.06, 0.5), at(0.06, 0.8), at(-0.06, 0.8)],
      [a, b, 0],
      GLASS,
      WINDOW,
    );
  }
  on.ring(1, 1, [0.64, 1.15], [0.64, 1.25], BROWN, 16);
  on.ring(1, 1, [0.64, 1.25], [0.6, 1.25], BROWN, 16);
  on.dome(1, 1, 0.62, 1.25, AMBER, 16);
  // The slit, and the telescope that looks out of it, a little to the right.
  const [c, d] = [Math.cos(0.35), Math.sin(0.35)];
  const spot = (r: number, z: number, side = 0): Spot => [
    1 + c * r - d * side,
    1 + d * r + c * side,
    1.25 + z,
  ];
  const slit = (up: number, side: number) => {
    const angle = (up / 180) * Math.PI;
    return spot(Math.cos(angle) * 0.635, Math.sin(angle) * 0.635, side);
  };
  for (let up = 8; up < 80; up += 18)
    on.face(
      [
        slit(up, -0.12),
        slit(up, 0.12),
        slit(up + 18, 0.12),
        slit(up + 18, -0.12),
      ],
      [c, d, 1],
      DARK,
    );
  on.beam(spot(0.3, 0.3), spot(0.78, 0.72), 0.15, STEEL);
  on.beam(spot(0.76, 0.7), spot(0.88, 0.81), 0.2, PALE);
  on.box(1.62, 1.62, 0.2, 0.2, 0, 0.12, BROWN);
};

const recordsHall = (on: Plot) => {
  on.box(0.15, 0.15, 1.7, 1.7, 0, 0.1, "#d3c39a");
  on.box(0.3, 0.25, 1.15, 1.45, 0.1, 1.15, SAND);
  on.windows("east", [1.45, 0.38, 0.22], 4, 0.33, 0.18, 0.36);
  on.windows("east", [1.45, 0.38, 0.8], 4, 0.33, 0.18, 0.28, LIT);
  // The drawers.
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++) {
      const [u, z] = [0.38 + col * 0.35, 0.2 + row * 0.33];
      on.pane("south", [u, 1.7, z], 0.3, 0.28, AMBER);
      on.pane("south", [u + 0.09, 1.71, z + 0.12], 0.12, 0.05, BROWN);
    }
  for (let i = 0; i < 5; i++)
    on.post(1.68, 0.32 + i * 0.33, 0.055, 0.1, 1.15, PALE);
  on.box(0.22, 0.17, 1.58, 1.61, 1.25, 0.12, AMBER);
  on.box(0.4, 0.35, 1.2, 1.25, 1.37, 0.1, "#b98a35");
};

const buildersYard = (on: Plot) => {
  on.box(0.15, 0.15, 1.7, 1.7, 0, 0.04, "#cbb68c");
  on.box(0.25, 0.25, 0.8, 0.65, 0.04, 0.55, SAND);
  on.pane("south", [0.35, 0.9, 0.04], 0.26, 0.4, BROWN);
  on.pane("south", [0.7, 0.9, 0.24], 0.24, 0.2, GLASS, WINDOW);
  on.pane("east", [1.05, 0.4, 0.24], 0.32, 0.2, GLASS, WINDOW);
  on.gable(0.2, 0.2, 0.9, 0.75, 0.59, 0.28, "u", AMBER, SAND);
  // A tower crane over it all.
  on.box(1.45, 0.3, 0.1, 0.1, 0.04, 1.9, AMBER);
  on.box(0.5, 0.31, 1.35, 0.08, 1.94, 0.08, AMBER);
  on.box(1.7, 0.27, 0.16, 0.16, 1.78, 0.16, "#8d8d88");
  on.box(1.4, 0.4, 0.18, 0.16, 1.72, 0.2, PALE);
  on.strand([0.6, 0.35, 1.94], [0.6, 0.35, 1.3], DARK);
  on.box(0.48, 0.28, 0.24, 0.14, 1.2, 0.1, BRICK);
  // The mixer.
  on.box(1.3, 1, 0.45, 0.35, 0.04, 0.16, DARK);
  on.ring(1.52, 1.18, [0.14, 0.2], [0.24, 0.36], "#d9703f", 10);
  on.ring(1.52, 1.18, [0.24, 0.36], [0.24, 0.48], PALE, 10);
  on.ring(1.52, 1.18, [0.24, 0.48], [0.12, 0.68], "#d9703f", 10);
  on.ring(1.52, 1.18, [0.12, 0.68], [0, 0.6], DARK, 10);
  // Beams in a stack, and bricks.
  for (let level = 0; level < 3; level++)
    for (let i = 0; i < 4 - level; i++)
      on.box(
        0.25,
        1.2 + level * 0.07 + i * 0.14,
        0.8,
        0.11,
        0.04 + level * 0.12,
        0.11,
        level === 1 ? "#bd8a5b" : TIMBER,
      );
  on.box(1.25, 1.5, 0.2, 0.25, 0.04, 0.2, BRICK);
  on.box(1.5, 1.5, 0.2, 0.25, 0.04, 0.12, BRICK);
};

const weatherStation = (on: Plot) => {
  on.bush(1.75, 0.3);
  on.box(0.2, 0.25, 0.95, 0.95, 0, 0.55, SAND);
  on.pane("south", [0.7, 1.2, 0], 0.26, 0.4, BROWN);
  on.windows("south", [0.3, 1.2, 0.2], 1, 0.3, 0.26, 0.2);
  on.windows("east", [1.15, 0.37, 0.2], 2, 0.42, 0.28, 0.2);
  on.box(0.15, 0.2, 1.05, 1.05, 0.55, 0.08, AMBER);
  // Its vane.
  on.box(0.7, 0.8, 0.04, 0.04, 0.63, 0.75, DARK);
  on.beam([0.48, 0.82, 1.2], [0.96, 0.82, 1.2], 0.035, DARK);
  on.face(
    [
      [0.96, 0.82, 1.1],
      [0.96, 0.82, 1.3],
      [1.1, 0.82, 1.2],
    ],
    [0, 1, 0],
    BRICK,
  );
  on.box(0.36, 0.81, 0.14, 0.02, 1.12, 0.16, BRICK);
  // The balloon.
  on.box(1.55, 0.72, 0.16, 0.16, 0, 0.1, BROWN);
  on.beam([1.63, 0.8, 0.1], [1.63, 0.8, 1.72], 0.015, DARK);
  on.ring(1.63, 0.8, [0.03, 1.7], [0.2, 1.88], "#d9703f", 10);
  on.ring(1.63, 0.8, [0.2, 1.88], [0.28, 2.08], PALE, 10);
  on.dome(1.63, 0.8, 0.28, 2.08, "#d9703f", 10);
  // The louvred box on legs.
  for (const [u, v] of [
    [1.43, 1.48],
    [1.73, 1.48],
    [1.43, 1.73],
    [1.73, 1.73],
  ])
    on.box(u, v, 0.05, 0.05, 0, 0.18, BROWN);
  on.box(1.4, 1.45, 0.41, 0.36, 0.18, 0.34, PALE);
  for (let i = 0; i < 4; i++) {
    on.pane("south", [1.43, 1.81, 0.21 + i * 0.075], 0.35, 0.035, STEEL);
    on.pane("east", [1.81, 1.48, 0.21 + i * 0.075], 0.3, 0.035, STEEL);
  }
  on.box(1.36, 1.41, 0.49, 0.44, 0.52, 0.05, AMBER);
};

// Cloud financial management: green houses that count the money.

const MOSS = "#8c9e4f";
const FERN = "#6f7f3f";
const MIST = "#e3e4c6";

const bank = (on: Plot) => {
  on.box(0.1, 0.1, 1.8, 1.8, 0, 0.09, "#cfcfae");
  on.box(0.2, 0.2, 1.6, 1.6, 0.09, 0.09, "#d8d8b8");
  on.box(0.3, 0.3, 1.4, 1.4, 0.18, 0.09, "#cfcfae");
  on.box(0.4, 0.4, 0.95, 1.2, 0.27, 0.9, MIST);
  on.windows("south", [0.5, 1.6, 0.45], 3, 0.29, 0.16, 0.5, LIT);
  on.pane("east", [1.35, 0.84, 0.27], 0.32, 0.6, FERN);
  for (let i = 0; i < 4; i++)
    on.post(1.55, 0.5 + i * 0.333, 0.07, 0.27, 0.9, PALE);
  on.box(0.35, 0.35, 1.32, 1.3, 1.17, 0.1, "#d8d8b8");
  // Stepped upwards, with the coin in front.
  on.box(0.45, 0.45, 1.12, 1.1, 1.27, 0.22, MOSS);
  on.box(0.6, 0.6, 0.97, 0.8, 1.49, 0.22, MOSS);
  on.box(0.75, 0.78, 0.82, 0.44, 1.71, 0.22, MOSS);
  on.disc("east", [1.6, 1, 1.56], 0.25, "#b98a35", { sides: 14 });
  on.disc("east", [1.62, 1, 1.56], 0.2, "#e6bb55", { sides: 14 });
  on.pane("east", [1.635, 0.97, 1.45], 0.06, 0.22, "#b98a35");
};

const savingsHouse = (on: Plot) => {
  on.bush(1.65, 0.4);
  on.box(0.5, 0.35, 0.95, 1.2, 0, 1.15, MIST);
  on.pane("east", [1.45, 0.8, 0], 0.28, 0.42, FERN);
  on.windows("east", [1.45, 0.45, 0.68], 3, 0.36, 0.2, 0.28);
  on.windows("south", [0.6, 1.55, 0.16], 2, 0.4, 0.24, 0.28);
  on.windows("south", [0.6, 1.55, 0.68], 2, 0.4, 0.24, 0.28);
  on.box(0.44, 0.29, 1.07, 1.32, 1.15, 0.1, FERN);
  // The money box, with a coin on its way in.
  on.box(0.62, 0.55, 0.7, 0.8, 1.25, 0.5, "#d98a8f");
  on.box(0.58, 0.51, 0.78, 0.88, 1.75, 0.07, "#c47278");
  on.box(0.8, 0.9, 0.36, 0.07, 1.82, 0.01, DARK);
  on.disc("south", [0.98, 0.93, 1.92], 0.19, "#b98a35", { sides: 14 });
  on.disc("south", [0.98, 0.94, 1.92], 0.15, "#e6bb55", { sides: 14 });
  on.disc("east", [1.32, 0.95, 1.5], 0.12, "#c47278");
  on.pane("east", [1.335, 0.93, 1.44], 0.04, 0.12, DARK);
  on.bush(1.7, 1.6);
};

const cashiers = (on: Plot) => {
  on.box(0.2, 0.25, 1.6, 0.85, 0, 0.75, MIST);
  on.windows("east", [1.8, 0.4, 0.28], 2, 0.34, 0.2, 0.28);
  // A window for each counter.
  for (let i = 0; i < 4; i++) {
    const u = 0.27 + i * 0.38;
    on.pane("south", [u, 1.1, 0.28], 0.3, 0.3, LIT, WINDOW);
    on.box(u - 0.01, 1.12, 0.32, 0.2, 0, 0.28, FERN);
    on.box(u - 0.03, 1.1, 0.36, 0.25, 0.28, 0.03, TIMBER);
    on.box(u + 0.2, 1.22, 0.07, 0.07, 0.31, 0.04, GOLD);
  }
  on.box(0.15, 0.2, 1.7, 0.95, 0.75, 0.08, FERN);
  // The awning, in stripes.
  for (let i = 0; i < 8; i++)
    on.slope(0.2 + i * 0.2, 1.1, 0.2, 0.42, 0.5, 0.24, i % 2 ? PALE : MOSS);
  // Ropes to queue between.
  for (const u of [0.45, 1, 1.55]) on.post(u, 1.75, 0.035, 0, 0.24, GOLD, 6);
  on.beam([0.45, 1.75, 0.2], [1.55, 1.75, 0.2], 0.03, BRICK);
};

const countingHouse = (on: Plot) => {
  on.box(0.25, 0.25, 1.2, 1.5, 0, 0.85, MIST);
  on.pane("south", [0.42, 1.75, 0], 0.28, 0.45, FERN);
  on.windows("south", [0.9, 1.75, 0.3], 1, 0.4, 0.32, 0.3);
  on.box(0.5, 0.45, 0.16, 0.16, 1.1, 0.42, BRICK);
  on.gable(0.17, 0.17, 1.36, 1.66, 0.85, 0.5, "v", MOSS, MIST);
  // The abacus, as wide as the front.
  on.pane("east", [1.45, 0.4, 0.14], 1.2, 0.62, DARK);
  on.box(1.45, 0.34, 0.1, 0.07, 0.06, 0.76, TIMBER);
  on.box(1.45, 0.34, 0.1, 1.32, 0.06, 0.07, TIMBER);
  const beads = ["#d9703f", GOLD, "#5d7fb5"];
  beads.forEach((hex, row) => {
    const z = 0.22 + row * 0.19;
    on.box(1.49, 0.41, 0.02, 1.18, z + 0.05, 0.02, STEEL);
    for (let i = 0; i < 6; i++) {
      const apart = i < 2 + row ? 0 : 0.28;
      on.box(1.455, 0.44 + i * 0.13 + apart, 0.09, 0.1, z, 0.13, hex);
    }
  });
  on.box(1.45, 1.59, 0.1, 0.07, 0.06, 0.76, TIMBER);
  on.box(1.45, 0.34, 0.1, 1.32, 0.78, 0.07, TIMBER);
  on.bush(1.78, 1.8);
};

// Developer tools: workshops under slate blue.

const TEAL = "#5e93a6";
const DEEP = "#47717f";
const FOG = "#d6e2e4";
const CARTON = "#c9955d";

const assemblyHall = (on: Plot) => {
  on.box(0.15, 0.2, 1.2, 1.55, 0, 0.75, FOG);
  on.windows("south", [0.25, 1.75, 0.3], 4, 0.27, 0.18, 0.28);
  for (let i = 0; i < 3; i++) {
    const v = 0.2 + i * 0.517;
    on.gable(0.15, v, 1.2, 0.517, 0.75, 0.3, "u", TEAL, FOG);
  }
  on.post(0.4, 0.45, 0.08, 0.85, 0.7, BRICK);
  on.pane("east", [1.35, 0.72, 0.1], 0.5, 0.5, DARK);
  on.windows("east", [1.35, 0.3, 0.3], 1, 0.3, 0.26, 0.28);
  on.windows("east", [1.35, 1.35, 0.3], 1, 0.3, 0.26, 0.28);
  // The belt, and what has just been made.
  for (const u of [1.42, 1.8]) on.box(u, 0.83, 0.05, 0.28, 0, 0.14, DEEP);
  on.box(1.33, 0.79, 0.62, 0.36, 0.14, 0.06, DARK);
  on.box(1.38, 0.87, 0.16, 0.2, 0.2, 0.17, CARTON);
  on.box(1.6, 0.87, 0.16, 0.2, 0.2, 0.17, "#d9703f");
  on.box(1.79, 0.87, 0.14, 0.2, 0.2, 0.17, CARTON);
  on.box(1.55, 1.45, 0.22, 0.22, 0, 0.2, CARTON);
};

const workshops = (on: Plot) => {
  const cog = (v: number, z: number, r: number, hex: string) => {
    for (let i = 0; i < 8; i++) {
      const angle = ((i + 0.5) / 8) * Math.PI * 2;
      const [a, b] = [Math.cos(angle), Math.sin(angle)];
      on.face(
        [
          [1.63, v + a * r - b * 0.05, z + b * r + a * 0.05],
          [1.63, v + a * r + b * 0.05, z + b * r - a * 0.05],
          [1.63, v + a * r * 1.3 + b * 0.04, z + b * r * 1.3 - a * 0.04],
          [1.63, v + a * r * 1.3 - b * 0.04, z + b * r * 1.3 + a * 0.04],
        ],
        [1, 0, 0],
        hex,
      );
    }
    on.disc("east", [1.62, v, z], r, hex, { sides: 16 });
    on.disc("east", [1.63, v, z], r * 0.4, FOG, { sides: 8 });
  };
  const shed = (v: number) => {
    on.box(0.25, v, 1.35, 0.75, 0, 0.6, FOG);
    on.pane("east", [1.6, v + 0.2, 0], 0.35, 0.42, DEEP);
    on.gable(0.2, v - 0.04, 1.42, 0.83, 0.6, 0.55, "u", TEAL, FOG);
  };
  shed(0.2);
  cog(0.56, 0.8, 0.14, "#d9703f");
  shed(1.05);
  on.windows("south", [0.38, 1.8, 0.2], 4, 0.3, 0.2, 0.24, LIT);
  cog(1.42, 0.8, 0.14, GOLD);
  on.box(1.75, 0.95, 0.14, 0.2, 0, 0.18, TIMBER);
};

const draftingStudio = (on: Plot) => {
  on.box(0.25, 0.25, 1.3, 1.1, 0, 0.65, FOG);
  on.pane("east", [1.55, 0.45, 0], 0.28, 0.45, DEEP);
  on.windows("east", [1.55, 0.88, 0.2], 1, 0.3, 0.32, 0.28);
  on.windows("south", [0.38, 1.35, 0.18], 3, 0.4, 0.28, 0.32);
  // The studio: glass from the ridge down to the front.
  on.box(0.2, 0.2, 1.4, 1.2, 0.65, 0.07, TEAL);
  on.face(
    [
      [1.55, 0.3, 0.72],
      [1.55, 1.35, 0.72],
      [1.55, 0.3, 1.55],
    ],
    [1, 0, 0],
    FOG,
  );
  on.box(0.25, 0.25, 1.3, 0.07, 0.72, 0.86, TEAL);
  for (let i = 0; i < 4; i++) {
    const u = 0.25 + i * 0.325;
    on.face(
      [
        [u + 0.02, 0.32, 1.55],
        [u + 0.305, 0.32, 1.55],
        [u + 0.305, 1.36, 0.73],
        [u + 0.02, 1.36, 0.73],
      ],
      [0, 1, 1],
      GLASS,
      WINDOW,
    );
    on.beam([u, 0.32, 1.56], [u, 1.37, 0.73], 0.04, DEEP);
  }
  on.beam([1.55, 0.32, 1.56], [1.55, 1.37, 0.73], 0.04, DEEP);
  // The drawing board.
  on.beam([0.75, 1.55, 0.02], [0.75, 1.75, 0.35], 0.04, TIMBER);
  on.beam([1.15, 1.55, 0.02], [1.15, 1.75, 0.35], 0.04, TIMBER);
  on.slope(0.6, 1.5, 0.72, 0.34, 0.18, 0.4, "#e4e0d0");
  on.slope(0.7, 1.58, 0.5, 0.17, 0.305, 0.2, TEAL);
};

const toolShed = (on: Plot) => {
  on.box(0.25, 0.3, 1.35, 1.35, 0, 0.8, TIMBER);
  for (let i = 1; i < 7; i++)
    on.pane("south", [0.25 + i * 0.19, 1.65, 0], 0.02, 0.8, "#8a5d38");
  on.pane("east", [1.6, 0.5, 0], 0.42, 0.55, DEEP);
  on.windows("east", [1.6, 1.12, 0.28], 1, 0.3, 0.32, 0.26, LIT);
  on.gable(0.17, 0.22, 1.51, 1.51, 0.8, 0.5, "v", TEAL, TIMBER);
  // A hammer and a spanner, as long as the wall is high.
  on.box(0.5, 1.66, 0.09, 0.05, 0.12, 0.6, "#e3c48f");
  on.box(0.36, 1.66, 0.38, 0.09, 0.68, 0.16, DARK);
  on.box(1.1, 1.66, 0.1, 0.05, 0.2, 0.5, STEEL);
  for (const z of [0.12, 0.68])
    on.disc("south", [1.15, 1.7, z + 0.05], 0.14, STEEL, { sides: 6 });
  on.disc("south", [1.15, 1.72, 0.17], 0.06, TIMBER, { sides: 6 });
  on.pane("south", [1.11, 1.72, 0.74], 0.08, 0.14, TIMBER);
  on.box(1.72, 0.35, 0.18, 0.4, 0, 0.12, "#d9703f");
};

// Application integration: mauve, for messages on their way.

const MAUVE = "#a8709b";
const PLUM = "#7d4f73";
const BLUSH = "#ead6e4";

const sortingOffice = (on: Plot) => {
  on.box(0.2, 0.2, 1.2, 1.6, 0, 0.95, BLUSH);
  // Pigeon holes, some with post in them.
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 5; col++) {
      const [v, z] = [0.29 + col * 0.29, 0.14 + row * 0.26];
      on.pane("east", [1.4, v, z], 0.24, 0.2, PLUM);
      if ((row * 3 + col * 2) % 4 < 2)
        on.pane(
          "east",
          [1.41, v + 0.04, z],
          0.15,
          0.1,
          (row + col) % 2 ? "#f0e6cf" : GOLD,
        );
    }
  on.windows("south", [0.3, 1.8, 0.3], 3, 0.36, 0.24, 0.36);
  on.box(0.14, 0.14, 1.32, 1.72, 0.95, 0.1, MAUVE);
  // An envelope for a sign.
  on.box(0.72, 0.5, 0.08, 1, 1.05, 0.6, "#efe2c4");
  on.face(
    [
      [0.81, 0.5, 1.65],
      [0.81, 1.5, 1.65],
      [0.81, 1, 1.3],
    ],
    [1, 0, 0],
    MAUVE,
  );
  // The chutes, and where they end.
  for (const v of [0.45, 1.25]) {
    on.beam([1.38, v, 0.62], [1.72, v, 0.2], 0.16, STEEL);
    on.box(1.62, v - 0.15, 0.28, 0.3, 0, 0.16, PLUM);
    on.box(1.68, v - 0.09, 0.15, 0.17, 0.16, 0.1, CARTON);
  }
  on.box(1.62, 0.76, 0.2, 0.2, 0, 0.18, CARTON);
};

const relayMast = (on: Plot) => {
  const [c, wide, high] = [0.75, 0.42, 1.95];
  const leg = (su: number, sv: number, z: number): Spot => {
    const r = wide * (1 - (z / high) * 0.82);
    return [c + su * r, c + sv * r, z];
  };
  const LEVELS = [0, 0.55, 1.05, 1.5, high];
  const side = (a: [number, number], b: [number, number]) =>
    LEVELS.slice(1).forEach((z, i) => {
      const from = LEVELS[i];
      on.strand(leg(...a, from), leg(...b, z), PLUM);
      on.strand(leg(...b, from), leg(...a, z), PLUM);
      on.strand(leg(...a, z), leg(...b, z), PLUM);
    });
  side([-1, -1], [1, -1]);
  side([-1, -1], [-1, 1]);
  for (const [su, sv] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
  ] as const)
    on.beam(leg(su, sv, 0.01), leg(su, sv, high), 0.05, MAUVE);
  side([1, -1], [1, 1]);
  side([-1, 1], [1, 1]);
  on.beam(leg(1, 1, 0.01), leg(1, 1, high), 0.05, MAUVE);
  on.box(c - 0.1, c - 0.1, 0.2, 0.2, high, 0.05, PLUM);
  on.box(c - 0.015, c - 0.015, 0.03, 0.03, high + 0.05, 0.4, BRICK);
  // Three dishes, each its own way.
  const dish = (wall: "south" | "east", at: Spot, r: number) => {
    on.disc(wall, at, r, PALE, { off: 0.05, sides: 12 });
    on.disc(wall, at, r * 0.72, "#cfc3cf", { off: 0.06, sides: 12 });
    on.disc(wall, at, r * 0.2, BRICK, { off: 0.08, sides: 6 });
  };
  dish("east", [0.95, 0.75, 1.62], 0.2);
  dish("south", [0.72, 0.98, 1.3], 0.22);
  dish("east", [1.08, 0.78, 1], 0.24);
  // The hut.
  on.box(1.15, 1.1, 0.65, 0.65, 0, 0.45, BLUSH);
  on.pane("east", [1.8, 1.2, 0], 0.2, 0.34, PLUM);
  on.windows("south", [1.25, 1.75, 0.16], 2, 0.26, 0.18, 0.18, LIT);
  on.box(1.1, 1.05, 0.75, 0.75, 0.45, 0.07, MAUVE);
  on.bush(0.4, 1.6);
};

const signalBox = (on: Plot) => {
  // The line runs under it from end to end.
  on.box(0.05, 0.65, 1.9, 0.62, 0, 0.03, "#b8ab99");
  for (let i = 0; i < 9; i++)
    on.box(0.12 + i * 0.21, 0.72, 0.08, 0.48, 0.03, 0.03, "#8a6a4d");
  for (const v of [0.82, 1.06]) on.box(0.05, v, 1.9, 0.03, 0.06, 0.04, STEEL);
  const signal = (u: number, v: number, stop: boolean) => {
    on.box(u, v, 0.05, 0.05, 0, 1.15, PALE);
    on.box(u - 0.04, v + 0.03, 0.13, 0.06, 0.86, 0.32, DARK);
    on.disc(
      "south",
      [u + 0.025, v + 0.09, 1.1],
      0.045,
      stop ? "#d8452f" : "#5b3a36",
      { sides: 8 },
    );
    on.disc(
      "south",
      [u + 0.025, v + 0.09, 0.95],
      0.045,
      stop ? "#36503f" : "#57b36b",
      { sides: 8 },
    );
  };
  signal(1.72, 0.42, true);
  // The cabin, on brick piers to either side of the line.
  on.box(0.5, 0.3, 0.85, 0.3, 0, 0.72, BRICK);
  on.box(0.5, 1.35, 0.85, 0.3, 0, 0.72, BRICK);
  on.box(0.42, 0.25, 1, 1.45, 0.72, 0.1, PLUM);
  on.box(0.5, 0.33, 0.84, 1.29, 0.82, 0.22, BLUSH);
  on.box(0.52, 0.35, 0.8, 1.25, 1.04, 0.32, BLUSH);
  on.windows("east", [1.32, 0.42, 1.06], 4, 0.3, 0.24, 0.27);
  on.windows("south", [0.57, 1.6, 1.06], 2, 0.36, 0.3, 0.27);
  on.gable(0.38, 0.21, 1.08, 1.53, 1.36, 0.42, "v", MAUVE, BLUSH);
  // Its stairs.
  for (let i = 0; i < 6; i++)
    on.box(1.42 + i * 0.08, 1.4, 0.08, 0.22, 0, 0.72 - i * 0.12, "#b9a2b3");
  signal(0.2, 1.45, false);
};

const coveredBridge = (on: Plot) => {
  const house = (u: number, v: number, roof: string) => {
    on.box(u, v, 0.6, 0.85, 0, 1, BLUSH);
    on.windows("south", [u + 0.08, v + 0.85, 0.16], 2, 0.26, 0.17, 0.26);
    on.windows("south", [u + 0.08, v + 0.85, 0.62], 2, 0.26, 0.17, 0.26, LIT);
    on.windows("east", [u + 0.6, v + 0.12, 0.62], 1, 0.3, 0.2, 0.26, LIT);
    on.gable(u - 0.06, v - 0.06, 0.72, 0.97, 1, 0.42, "v", roof, BLUSH);
  };
  on.water(0.72, 0.1, 0.55, 1.8);
  house(0.1, 0.55, MAUVE);
  // From one upper floor to the other.
  on.box(0.68, 0.8, 0.64, 0.4, 0.5, 0.08, PLUM);
  on.box(0.68, 0.84, 0.64, 0.32, 0.58, 0.32, "#cfa9c4");
  on.windows("south", [0.75, 1.16, 0.64], 3, 0.19, 0.12, 0.2, LIT);
  on.gable(0.68, 0.77, 0.64, 0.46, 0.9, 0.2, "u", PLUM, PLUM);
  house(1.32, 0.3, MAUVE);
  on.pane("south", [1.5, 1.16, 0], 0.18, 0.4, PLUM);
  on.box(0.82, 1.55, 0.3, 0.16, 0.01, 0.08, TIMBER);
  on.ring(0.35, 1.7, [0.1, 0], [0, 0.2], LEAF, 6);
};

export const tools: Readonly<Record<string, Four>> = {
  "management-and-governance": [
    observatory,
    recordsHall,
    buildersYard,
    weatherStation,
  ],
  "cloud-financial-management": [bank, savingsHouse, cashiers, countingHouse],
  "developer-tools": [assemblyHall, workshops, draftingStudio, toolShed],
  "application-integration": [
    sortingOffice,
    relayMast,
    signalBox,
    coveredBridge,
  ],
};
