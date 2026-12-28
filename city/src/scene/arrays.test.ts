import { describe, expect, it } from "vitest";
import { standUp } from "./arrays";
import type { MeshData } from "./modelFormat";
import { Z_SCALE } from "./pose";

const mesh: MeshData = {
  positions: new Float32Array([1, 2, 3, 4, 5, 6, 7, 8, 9]),
  normals: new Int8Array([10, 20, 30, 0, 0, 127, 0, 127, 0]),
  colours: new Uint8Array([255, 0, 188, 0, 0, 0, 255, 255, 255]),
  materials: new Uint8Array([0, 1, 2]),
  parts: new Uint16Array([0, 5, 5]),
  index: new Uint32Array([0, 1, 2, 2, 1, 0]),
};

describe("standing a mesh up in the scene", () => {
  it("turns height into y and rows into z", () => {
    const { position, normal } = standUp(mesh);
    [1, 3 * Z_SCALE, 2].forEach((n, i) => expect(position[i]).toBeCloseTo(n));
    expect([...normal.slice(0, 3)]).toEqual([10, 30, 20]);
  });

  it("draws the nearest triangles first, so hidden ones cost nothing", () => {
    // The model is in the painter's order: the farthest first.
    expect([...standUp(mesh).index]).toEqual([2, 1, 0, 0, 1, 2]);
  });

  it("stores the square root of each colour's light", () => {
    const { colour } = standUp(mesh);
    expect(colour[0]).toBe(255);
    expect(colour[1]).toBe(0);
    // sRGB 188 is half the light, whose root is 0.707.
    expect(colour[2] / 255).toBeCloseTo(0.707, 1);
  });
});
