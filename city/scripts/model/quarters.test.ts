import { describe, expect, it } from "vitest";
import { KINDS, TOPS } from "@/towns/aws/kinds";
import { WINDOW, type MeshData } from "@/scene/modelFormat";
import { pictureOf } from "./picture";
import { quarterMeshes } from "./quarters";

const meshes = quarterMeshes();
const named = Object.entries(meshes).flatMap(([quarter, four]) =>
  four.map((mesh, kind): [string, MeshData] => [`${quarter} ${kind}`, mesh]),
);
const along = ({ positions }: MeshData, axis: number) =>
  [...positions].filter((_, i) => i % 3 === axis);

describe("the quarters' own buildings", () => {
  it("are as many as each quarter has use for", () => {
    expect(Object.keys(meshes).sort()).toEqual(Object.keys(KINDS).sort());
    expect(named).toHaveLength(82);
    Object.entries(meshes).forEach(([quarter, its]) =>
      expect(its, quarter).toHaveLength(new Set(KINDS[quarter]).size),
    );
  });

  it.each(named)("%s stays on its plot, and low enough", (_, mesh) => {
    [0, 1].forEach((axis) => {
      expect(Math.min(...along(mesh, axis))).toBeGreaterThanOrEqual(0);
      expect(Math.max(...along(mesh, axis))).toBeLessThanOrEqual(2);
    });
    expect(Math.min(...along(mesh, 2))).toBeCloseTo(0.06, 2);
    expect(Math.max(...along(mesh, 2))).toBeLessThanOrEqual(2.6);
  });

  // Where a label, a card's tail and a tap look for the roof.
  it("are as high as the map takes them to be", () => {
    const tops = Object.fromEntries(
      Object.entries(meshes).map(([quarter, four]) => [
        quarter,
        four.map((mesh) => -pictureOf(mesh).box.minY),
      ]),
    );
    expect(TOPS).toEqual(tops);
  });

  it.each(named)("%s is light enough", (_, { index }) => {
    expect(index.length / 3).toBeGreaterThan(50);
    expect(index.length / 3).toBeLessThan(700);
  });

  // One without an area has no side to face the light with.
  it.each(named)("%s is made of whole triangles", (_, mesh) => {
    const { positions, index } = mesh;
    const at = (i: number) => [0, 1, 2].map((k) => positions[i * 3 + k]);
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [at(index[i]), at(index[i + 1]), at(index[i + 2])];
      const [p, q] = [b, c].map((spot) => spot.map((n, k) => n - a[k]));
      const twice = Math.hypot(
        p[1] * q[2] - p[2] * q[1],
        p[2] * q[0] - p[0] * q[2],
        p[0] * q[1] - p[1] * q[0],
      );
      expect(twice).toBeGreaterThan(1e-7);
    }
  });

  it.each(named)("%s has no roof the sun burns out", (_, mesh) => {
    const pale = [...mesh.materials.keys()].filter(
      (i) =>
        mesh.normals[i * 3 + 2] > 100 &&
        [0, 1, 2].every((k) => mesh.colours[i * 3 + k] > 232),
    );
    expect(pale).toEqual([]);
  });

  it("have windows to light at night, but for sheds and works", () => {
    expect(
      named
        .filter(([, { materials }]) => !materials.includes(WINDOW))
        .map(([name]) => name)
        .sort(),
    ).toEqual([
      "containers 0",
      "containers 1",
      "containers 2",
      "networking-and-content-delivery 3",
      "security-identity-and-compliance 1",
      "storage 2",
    ]);
  });
});
