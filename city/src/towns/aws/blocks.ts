import { standUp, type SceneArrays } from "@/scene/arrays";
import { EMPTY_MESH } from "@/scene/modelFormat";
import type { Block } from "./gate";

// How far a block stands in from its plot's edges, in tiles.
export const INSET = 0.25;

const FULL = 127; // a normal's length

// A block's top and the two sides the viewer sees, as corners of the block
// (column, row, height, each 0 or 1), clockwise as the scene wants them, and
// the way each faces.
const SIDES = [
  { faces: [0, 0, 1], corners: ["001", "011", "111", "101"] },
  { faces: [0, 1, 0], corners: ["010", "110", "111", "011"] },
  { faces: [1, 0, 0], corners: ["110", "100", "101", "111"] },
];
const TWO_TRIANGLES = [0, 1, 2, 0, 2, 3];

// The blocks that stand for a city seen from far away, for the 3D scene.
// Their colours are #rrggbb.
export const blockShapes = (blocks: readonly Block[]): SceneArrays => {
  const positions: number[] = [];
  const normals: number[] = [];
  const colours: number[] = [];
  const index: number[] = [];
  for (const { tile, footprint, height, colour } of blocks) {
    const paint = [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
    for (const { faces, corners } of SIDES) {
      const first = positions.length / 3;
      index.push(...TWO_TRIANGLES.map((corner) => first + corner));
      for (const corner of corners) {
        const [u, v, z] = [...corner].map(Number);
        positions.push(
          tile.col + INSET + u * (footprint.cols - INSET * 2),
          tile.row + INSET + v * (footprint.rows - INSET * 2),
          z * height,
        );
        normals.push(...faces.map((n) => n * FULL));
        colours.push(...paint);
      }
    }
  }
  const corners = positions.length / 3;
  return standUp({
    ...EMPTY_MESH,
    positions: Float32Array.from(positions),
    normals: Int8Array.from(normals),
    colours: Uint8Array.from(colours),
    materials: new Uint8Array(corners),
    parts: new Uint16Array(corners),
    index: Uint32Array.from(index),
  });
};
