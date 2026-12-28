import { describe, expect, it } from "vitest";
import type { MeshData } from "@/scene/modelFormat";
import { solids } from "./solids";
import { pictureOf } from "./picture";

const cube = (): MeshData => {
  const mesh = solids();
  mesh.box({ u: 0, v: 0, z: 0, w: 1, d: 1, h: 1 }, "#c08040");
  return mesh.build();
};
const brightness = (fill: string) =>
  [1, 3, 5].reduce((sum, i) => sum + parseInt(fill.slice(i, i + 2), 16), 0);

describe("a mesh as a picture", () => {
  const { svg, box } = pictureOf(cube());
  const paths = [
    ...svg.matchAll(/<path fill="(#[0-9a-f]{6})"[^>]*d="([^"]+)"/g),
  ];

  it("shows a cube's three faces, the top one lightest", () => {
    expect(paths).toHaveLength(3);
    const [top, left, right] = paths
      .map(([, fill]) => brightness(fill))
      .sort((a, b) => b - a);
    expect(top).toBe(brightness("#c08040"));
    expect(left / top).toBeCloseTo(0.9, 1);
    expect(right / top).toBeCloseTo(0.78, 1);
  });

  it("fits its box round what it shows, from the mesh's own origin", () => {
    const edges = [box.minX, box.minY, box.maxX, box.maxY];
    [-32, -32, 32, 32].forEach((edge, i) =>
      expect(Math.abs(edges[i] - edge)).toBeLessThanOrEqual(1),
    );
  });

  it("paints what is nearer later", () => {
    const mesh = solids();
    mesh.box({ u: 0, v: 0, z: 0, w: 1, d: 1, h: 1 }, "#ff0000");
    mesh.box({ u: 1, v: 1, z: 0, w: 1, d: 1, h: 1 }, "#0000ff");
    const drawn = pictureOf(mesh.build()).svg;
    expect(drawn.lastIndexOf("#0000")).toBeGreaterThan(
      drawn.lastIndexOf('0000"'),
    );
  });

  it("is a plain picture, with nothing in it to run or fetch", () => {
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
    expect(svg).not.toMatch(/<script|href|style/);
  });
});
