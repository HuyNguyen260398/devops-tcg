import { describe, expect, it } from "vitest";
import { PLAIN, WINDOW, type MeshData } from "@/scene/modelFormat";
import { solids } from "./solids";

type Kit = ReturnType<typeof solids>;
const BLOCK = { u: 0.2, v: 0.3, z: 0.5, w: 1.2, d: 0.8, h: 0.4 };
const made = (draw: (kit: Kit) => void) => {
  const kit = solids();
  draw(kit);
  return kit.build();
};
const boundsOf = ({ positions }: MeshData) =>
  [0, 1, 2].map((axis) => {
    const all = [...positions].filter((_, i) => i % 3 === axis);
    return [Math.min(...all), Math.max(...all)];
  });

const shapes: [string, (kit: Kit) => void, number[][]][] = [
  ...(["u", "v"] as const).flatMap((along): typeof shapes => [
    [
      `a gable along ${along}`,
      (kit) => kit.gable(BLOCK, along, "#aa0000", "#00aa00"),
      [
        [0.2, 1.4],
        [0.3, 1.1],
        [0.5, 0.9],
      ],
    ],
    [
      `a vault along ${along}`,
      (kit) => kit.vault(BLOCK, along, "#aa0000", "#00aa00"),
      [
        [0.2, 1.4],
        [0.3, 1.1],
        [0.5, 0.9],
      ],
    ],
  ]),
  [
    "a dome",
    (kit) => kit.dome({ u: 1, v: 1 }, 0.5, 0.2, "#aa0000", 32),
    [
      [0.5, 1.5],
      [0.5, 1.5],
      [0.2, 0.7],
    ],
  ],
  [
    "a post",
    (kit) => kit.post({ u: 1, v: 1 }, 0.5, 0.2, 0.6, "#aa0000", 32),
    [
      [0.5, 1.5],
      [0.5, 1.5],
      [0.2, 0.8],
    ],
  ],
  [
    "a slope",
    (kit) => kit.slope(BLOCK, "#aa0000"),
    [
      [0.2, 1.4],
      [0.3, 1.1],
      [0.5, 0.9],
    ],
  ],
  [
    "a pane to the south",
    (kit) => kit.pane("south", [0.2, 1, 0.5], 0.3, 0.2, "#aa0000"),
    [
      [0.2, 0.5],
      [1.008, 1.008],
      [0.5, 0.7],
    ],
  ],
  [
    "a pane to the east",
    (kit) => kit.pane("east", [1, 0.2, 0.5], 0.3, 0.2, "#aa0000"),
    [
      [1.008, 1.008],
      [0.2, 0.5],
      [0.5, 0.7],
    ],
  ],
];

describe("the solids kit", () => {
  it.each(shapes)("%s fills its block", (_, draw, bounds) => {
    boundsOf(made(draw)).forEach((range, axis) =>
      range.forEach((n, end) => expect(n).toBeCloseTo(bounds[axis][end], 1)),
    );
  });

  // The way picture.ts and the scene tell the front of a face from its back.
  it.each(shapes)("%s faces outwards", (_, draw) => {
    const { positions, normals, index } = made(draw);
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) =>
        positions.slice(index[i + k] * 3, index[i + k] * 3 + 3),
      );
      const [e, f] = [b, c].map((to) => [...to].map((n, k) => n - a[k]));
      const cross = [
        e[2] * f[1] - e[1] * f[2],
        e[0] * f[2] - e[2] * f[0],
        e[1] * f[0] - e[0] * f[1],
      ];
      const normal = [...normals.slice(index[i] * 3, index[i] * 3 + 3)];
      expect(Math.hypot(...normal) / 127).toBeCloseTo(1, 1);
      const size = Math.hypot(...cross);
      expect(size).toBeGreaterThan(0);
      expect(
        cross.reduce((sum, n, k) => sum + n * normal[k], 0) / size / 127,
      ).toBeGreaterThan(0.95);
    }
  });

  it("sets a dome and a vault with their outsides out", () => {
    const { positions, normals } = made((kit) => {
      kit.dome({ u: 1, v: 1 }, 0.5, 0, "#aa0000");
    });
    for (let i = 0; i < positions.length; i += 3) {
      const away =
        (positions[i] - 1) * normals[i] +
        (positions[i + 1] - 1) * normals[i + 1] +
        positions[i + 2] * normals[i + 2];
      expect(away).toBeGreaterThan(0);
    }
    const vault = made((kit) => kit.vault(BLOCK, "u", "#aa0000", "#00aa00"));
    const roof = [...vault.colours.keys()].filter(
      (i) => i % 3 === 0 && vault.colours[i] === 0xaa,
    );
    roof.forEach((i) => expect(vault.normals[i + 2]).toBeGreaterThan(0));
  });

  it("keeps what a pane and a vault's ends are made of", () => {
    expect([
      ...made((kit) => kit.pane("south", [0, 0, 0], 1, 1, "#ffffff", WINDOW))
        .materials,
    ]).toEqual([WINDOW, WINDOW, WINDOW, WINDOW]);
    const { materials, colours } = made((kit) =>
      kit.vault(BLOCK, "v", "#aa0000", "#00aa00", WINDOW),
    );
    materials.forEach((material, i) =>
      expect(material).toBe(colours[i * 3] === 0xaa ? PLAIN : WINDOW),
    );
  });
});
