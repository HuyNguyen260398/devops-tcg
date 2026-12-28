import { describe, expect, it } from "vitest";
import { toScreen } from "@/lib/iso";
import type { MeshData } from "./modelFormat";
import { outlinesOf } from "./outlines";

// Triangles of [column, row, height] corners, each with its part.
const meshOf = (
  triangles: readonly {
    part: number;
    at: readonly (readonly [number, number, number])[];
  }[],
): MeshData => {
  const corners = triangles.flatMap(({ at }) => at);
  return {
    positions: new Float32Array(corners.flat()),
    normals: new Int8Array(corners.length * 3),
    colours: new Uint8Array(corners.length * 3),
    materials: new Uint8Array(corners.length),
    parts: new Uint16Array(
      triangles.flatMap(({ part, at }) => at.map(() => part)),
    ),
    index: Uint32Array.from(corners, (_, i) => i),
  };
};

// Whether a point is in a path made of "Mx yhwvhh-wz" boxes.
const inside = (d: string, x: number, y: number) =>
  [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)h([\d.]+)v([\d.]+)h-[\d.]+z/g)].some(
    ([, left, top, width, height]) =>
      x >= +left && x <= +left + +width && y >= +top && y <= +top + +height,
  );

describe("where the 3D city's buildings answer a tap", () => {
  // A wall two tiles tall along the front of a plot, and a second building.
  const wall = [
    {
      part: 1,
      at: [
        [0, 2, 0],
        [2, 2, 0],
        [2, 2, 2],
      ],
    },
    {
      part: 1,
      at: [
        [0, 2, 0],
        [2, 2, 2],
        [0, 2, 2],
      ],
    },
    {
      part: 2,
      at: [
        [5, 5, 0],
        [6, 5, 0],
        [6, 6, 0],
      ],
    },
    {
      part: 0,
      at: [
        [9, 9, 0],
        [12, 9, 0],
        [12, 12, 0],
      ],
    },
  ] as const;
  const [first, second] = outlinesOf(meshOf(wall), 2);

  it("covers what the viewer sees of the building, up to its roof", () => {
    const { x, y } = toScreen({ col: 1, row: 2 });
    expect(inside(first, x, y - 4)).toBe(true);
    expect(inside(first, x, y - 32)).toBe(true);
    expect(inside(first, x, y - 60)).toBe(true);
  });

  it("covers nothing beside it, and only its own building", () => {
    const { x, y } = toScreen({ col: 1, row: 2 });
    expect(inside(first, x, y - 72)).toBe(false);
    expect(inside(first, x, y + 8)).toBe(false);
    const other = toScreen({ col: 5.8, row: 5.3 });
    expect(inside(second, other.x, other.y)).toBe(true);
    expect(inside(first, other.x, other.y)).toBe(false);
    const scenery = toScreen({ col: 11, row: 10 });
    expect(inside(first + second, scenery.x, scenery.y)).toBe(false);
  });

  it("counts from the city's own first part", () => {
    const numbered = [
      { ...wall[0], part: 1000 },
      { ...wall[2], part: 65535 },
    ];
    const paths = outlinesOf(meshOf(numbered), 1, 1000);
    expect(paths).toHaveLength(1);
    const { x, y } = toScreen({ col: 1.8, row: 2 });
    expect(inside(paths[0], x, y - 4)).toBe(true);
    const other = toScreen({ col: 5.8, row: 5.3 });
    expect(inside(paths[0], other.x, other.y)).toBe(false);
  });
});
