import type { MeshData } from "./modelFormat";
import { Z_SCALE } from "./pose";

// A mesh as the graphics chip wants it: height along y, colours as light
// rather than paint, and the triangles in the order that is cheapest to draw.

export interface SceneArrays {
  readonly position: Float32Array;
  readonly normal: Int8Array;
  readonly colour: Uint8Array;
  readonly material: Uint8Array;
  readonly part: Uint16Array;
  readonly index: Uint32Array;
}

// The strength of light an sRGB value stands for, 0 to 1.
const light = (value: number): number => {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
// Kept as its square root, which the shader squares: eight bits of plain
// light are too few for dark colours.
const LIGHT_ROOT = Uint8Array.from({ length: 256 }, (_, i) =>
  Math.round(Math.sqrt(light(i)) * 255),
);

export const standUp = (mesh: MeshData): SceneArrays => {
  const { positions, normals, colours, materials, parts, index } = mesh;
  const position = new Float32Array(positions.length);
  const normal = new Int8Array(normals.length);
  for (let i = 0; i < positions.length; i += 3) {
    position[i] = positions[i];
    position[i + 1] = positions[i + 2] * Z_SCALE;
    position[i + 2] = positions[i + 1];
    normal[i] = normals[i];
    normal[i + 1] = normals[i + 2];
    normal[i + 2] = normals[i + 1];
  }

  // The model comes back to front, as it was painted. Drawn front to back
  // instead, whatever is hidden is thrown away before it is coloured in.
  const ordered = new Uint32Array(index.length);
  for (let i = 0; i < index.length; i += 3) {
    ordered.set(index.subarray(i, i + 3), index.length - 3 - i);
  }

  return {
    position,
    normal,
    colour: colours.map((value) => LIGHT_ROOT[value]),
    material: materials,
    part: parts,
    index: ordered,
  };
};
