import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  box,
  cylinder,
  opening,
  parapet,
  project,
  ring,
  type Frame,
  type Poly,
} from "@/art/kit";
import { startRecording, stopRecording, type Recording } from "@/art/record";
import { toScreen } from "@/lib/iso";
import { LAMP, PLAIN, WATER, WINDOW, type MeshData } from "@/scene/modelFormat";
import { MeshBuilder, liftDrawing } from "./lift";
import { createPaint } from "./paint";

const paintOf = createPaint(`
  :root { --brick: #aa5533; --pond-water: #88ccdd; --street-lamp: #ffdd88; --lamp-post: #333333 }
  .art-face { fill: var(--fill); stroke: #000000; stroke-width: 2 }
  .art-line { fill: none; stroke: #000000; stroke-width: 1 }
  .shrub { fill: #00ff00 }
  .highway-shoulder { fill: none; stroke: #010203; stroke-width: 4 }
`);
const frame: Frame = {
  origin: { x: 0, y: 320 },
  size: { cols: 2, rows: 2 },
};
// That origin is the world tile (10, 10).
const BLOCK = { u: 0, v: 0, w: 2, d: 2, h: 1 };

let recording: Recording;
beforeEach(() => {
  recording = startRecording();
});
afterEach(stopRecording);

const pts = (poly: Poly) => poly.map(({ x, y }) => `${x},${y}`).join(" ");
const face = (d: string, fill = "brick") =>
  `<path class="art-face" style="--fill:var(--${fill})" d="${d}"/>`;
const wall = (poly: Poly) =>
  `<polygon class="art-face" style="--fill:var(--brick)" points="${pts(poly)}"/>`;

const lift = (markup: string): MeshData => {
  const host = document.createElement("div");
  host.innerHTML = `<svg><g class="city-building">${markup}</g></svg>`;
  const mesh = new MeshBuilder();
  liftDrawing(host.querySelector("svg")!, {
    recording,
    paintOf,
    into: () => ({ mesh, part: 3 }),
  });
  return mesh.build();
};

const corners = (mesh: MeshData, colour?: readonly number[]) =>
  [...mesh.index]
    .filter(
      (i) => !colour || colour.every((c, k) => mesh.colours[i * 3 + k] === c),
    )
    .map((i) => {
      const [u, v, z] = mesh.positions.slice(i * 3, i * 3 + 3);
      const [nu, nv, nz] = [...mesh.normals.slice(i * 3, i * 3 + 3)].map(
        (n) => n / 127,
      );
      return { u, v, z, nu, nv, nz };
    });

describe("lifting a drawing into 3D", () => {
  it("puts a wall where the kit meant it, facing out", () => {
    const mesh = lift(wall(box(frame, BLOCK).left));
    const found = corners(mesh);
    expect(found).toHaveLength(6);
    for (const { u, v, z, nu, nv, nz } of found) {
      expect(v).toBeCloseTo(12, 1);
      expect(u).toBeGreaterThan(9.9);
      expect(u).toBeLessThan(12.1);
      expect([0, 1].some((h) => Math.abs(z - h) < 0.05)).toBe(true);
      expect([nu, nv, nz].map(Math.round)).toEqual([0, 1, 0]);
    }
    expect([...new Set(mesh.parts)]).toEqual([3]);
  });

  it("puts a window on its wall and marks it as one", () => {
    const { left } = box(frame, BLOCK);
    const place = { at: 0.5, width: 0.3, bottom: 0.4, height: 0.3 };
    const mesh = lift(
      wall(left) + face(opening(frame, BLOCK, "left", place), "street-lamp"),
    );
    const found = corners(mesh, [0xff, 0xdd, 0x88]);
    expect(found).toHaveLength(6);
    found.forEach(({ v }) => expect(v).toBeCloseTo(12, 1));
    expect([...new Set(mesh.materials)]).toEqual([PLAIN, WINDOW]);
  });

  it("puts a drawing that names no point on the wall behind it", () => {
    const { left } = box(frame, BLOCK);
    const at = project(frame, { u: 1, v: 2, z: 0.5 });
    const x = Math.round(at.x) + 0.5;
    const y = Math.round(at.y) + 0.5;
    const mesh = lift(
      wall(left) + `<path class="shrub" d="M ${x} ${y} h 4 v 4 h -4 Z"/>`,
    );
    const found = corners(mesh, [0, 255, 0]);
    expect(found).toHaveLength(6);
    found.forEach(({ v }) => expect(v).toBeCloseTo(12, 1));
  });

  it("stands a crown up in front of its trunk, not flat against it", () => {
    const at = { u: 1, v: 1, z: 0 };
    const trunk = cylinder(frame, { ...at, r: 0.05, h: 0.6 });
    const { x, y } = project(frame, { ...at, z: 0.6 });
    const mesh = lift(
      face(trunk.body) +
        `<path class="shrub" d="M ${x - 14.5} ${y + 12} h 29 v -16 h -29 Z"/>`,
    );
    const found = corners(mesh, [0, 255, 0]);
    // Every corner at one depth: the blob faces the viewer.
    const depths = found.map(({ u, v }) => u + v);
    expect(Math.max(...depths) - Math.min(...depths)).toBeLessThan(0.01);
    expect(Math.min(...found.map(({ z }) => z))).toBeGreaterThan(0.15);
    expect(found[0].nz).toBeCloseTo(0.79, 1);
  });

  it("draws the sunken rings of an arena over its rim", () => {
    const rim = ring(frame, { u: 1, v: 1, z: 1, r: 0.8 });
    const floor = ring(frame, { u: 1, v: 1, z: 0.4, r: 0.3 });
    const mesh = lift(face(rim) + face(floor, "street-lamp"));
    const lowest = Math.min(
      ...corners(mesh, [0xff, 0xdd, 0x88]).map(({ z }) => z),
    );
    expect(lowest).toBeGreaterThan(1);
  });

  it("lays the highway under the town's own ground", () => {
    const d = pts(box(frame, { ...BLOCK, h: 0 }).top);
    const mesh = lift(
      `<g class="highway"><path class="highway-shoulder" d="M${d}Z"/><path class="shrub" d="M${d}Z"/></g>
       <g class="ground"><polygon class="art-face" style="--fill:var(--brick)" points="${d}"/></g>`,
    );
    const top = (colour: number[]) =>
      Math.max(...corners(mesh, colour).map(({ z }) => z));
    const sand = -0.012;
    expect(top([1, 2, 3])).toBeGreaterThan(sand);
    expect(top([0, 255, 0])).toBeGreaterThan(top([1, 2, 3]));
    expect(top([0xaa, 0x55, 0x33])).toBeGreaterThan(top([0, 255, 0]));
  });

  it("stands anything else upright on the ground", () => {
    const { x, y } = toScreen({ col: 30, row: 5 });
    const mesh = lift(
      `<path class="shrub" d="M ${x - 4.5} ${y} h 9 v -16 h -9 Z"/>`,
    );
    const found = corners(mesh);
    const foot = found.filter(({ z }) => z < 0.1);
    const head = found.filter(({ z }) => z > 0.1);
    expect(foot.length).toBeGreaterThan(0);
    expect(head.length).toBeGreaterThan(0);
    head.forEach(({ z }) => expect(z).toBeCloseTo(0.5, 1));
    found.forEach(({ u, v }) => expect(u + v).toBeCloseTo(35, 1));
  });

  it("stands a moved drawing at the point it was moved to", () => {
    const { x, y } = project(frame, { u: 1, v: 1, z: 0.5 });
    const mesh = lift(
      `<g transform="translate(${x} ${y}) scale(-2 2)"><path class="shrub" d="M0 0H3V-8H0Z"/></g>`,
    );
    const found = corners(mesh);
    const lowest = Math.min(...found.map(({ z }) => z));
    const highest = Math.max(...found.map(({ z }) => z));
    expect(lowest).toBeCloseTo(0.5, 1);
    expect(highest).toBeCloseTo(1, 1);
    // Three units at twice the size, turned to the left on screen.
    const left = Math.min(...found.map(({ u, v }) => (u - v) * 32));
    expect(left).toBeCloseTo(x - 6, 0);
  });

  it("makes a tank round, with walls that face outwards", () => {
    const tank = cylinder(frame, { u: 1, v: 1, z: 0, r: 0.5, h: 1 });
    const mesh = lift(face(tank.body));
    const found = corners(mesh);
    expect(found.length).toBeGreaterThan(60);
    for (const { u, v, nu, nv, nz } of found) {
      expect(Math.hypot(u - 11, v - 11)).toBeCloseTo(0.5, 1);
      expect((u - 11) * nu + (v - 11) * nv).toBeGreaterThan(0.45);
      expect(nz).toBeCloseTo(0, 1);
    }
  });

  it("winds every triangle to face the way it is lit", () => {
    const { left, right, top } = box(frame, BLOCK);
    const tank = cylinder(frame, { u: 1, v: 1, z: 1, r: 0.5, h: 1 });
    const mesh = lift(
      [left, right, top].map(wall).join("") + face(tank.body) + face(tank.top),
    );
    const found = corners(mesh);
    for (let i = 0; i < found.length; i += 3) {
      const [a, b, c] = found.slice(i, i + 3);
      // In the scene, height is y and rows run along z.
      const e = [b.u - a.u, b.z - a.z, b.v - a.v];
      const f = [c.u - a.u, c.z - a.z, c.v - a.v];
      const facing =
        (e[1] * f[2] - e[2] * f[1]) * a.nu +
        (e[2] * f[0] - e[0] * f[2]) * a.nz +
        (e[0] * f[1] - e[1] * f[0]) * a.nv;
      expect(facing).toBeGreaterThan(0);
    }
  });

  it("keeps lines that are drawn as lines, and drops outlines", () => {
    const { left } = box(frame, BLOCK);
    const a = project(frame, { u: 0, v: 2, z: 0.5 });
    const b = project(frame, { u: 2, v: 2, z: 0.5 });
    const line = `<path class="art-line" d="M ${a.x} ${a.y} L ${b.x} ${b.y}"/>`;
    expect(corners(lift(wall(left)), [0, 0, 0])).toHaveLength(0);
    expect(corners(lift(wall(left) + line), [0, 0, 0])).toHaveLength(6);
  });

  it("tells water, lamps and lamp posts apart by their token", () => {
    const { left } = box(frame, BLOCK);
    const material = (token: string) =>
      lift(wall(left).replace("--brick", `--${token}`)).materials[0];
    expect(material("pond-water")).toBe(WATER);
    expect(material("street-lamp")).toBe(LAMP);
    expect(material("lamp-post")).toBe(PLAIN);
  });

  it("shows a sunken roof floor that is painted over its parapet", () => {
    // The parapet is drawn as a solid block, and the floor inside it after.
    const { left, right, top, floor } = parapet(frame, BLOCK, {
      height: 0.4,
      inset: 0.2,
    });
    const mesh = lift(
      [left, right, top].map(wall).join("") +
        face(`M${pts(floor)}Z`, "street-lamp"),
    );
    // Along a line of sight, the nearer point is the higher one.
    const heightAt = (colour: readonly number[]) =>
      Math.max(...corners(mesh, colour).map(({ z }) => z));
    const lid = heightAt([0xaa, 0x55, 0x33]);
    const laid = heightAt([0xff, 0xdd, 0x88]);
    expect(laid).toBeGreaterThan(lid);
    expect(laid - lid).toBeLessThan(0.05);
    // It moved along the line of sight, so it is drawn where it was.
    const xs = corners(mesh, [0xff, 0xdd, 0x88]).map(
      ({ u, v }) => (u - v) * 32,
    );
    expect(Math.min(...xs)).toBeCloseTo(
      Math.min(...floor.map(({ x }) => x)),
      0,
    );
  });

  it("lays each new shape over the last, so none flicker", () => {
    const { top } = box(frame, BLOCK);
    const mesh = lift(wall(top) + wall(top));
    const heights = [...new Set(corners(mesh).map(({ z }) => z.toFixed(5)))];
    expect(heights).toHaveLength(2);
    expect(Math.abs(Number(heights[0]) - Number(heights[1]))).toBeGreaterThan(
      1 / 513,
    );
  });
});
