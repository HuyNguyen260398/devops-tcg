import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { conceptCards } from "@devops/concepts";
import { LOOK_IDS } from "@/lib/fleet";
import { AWS_GROUND } from "@/towns/aws/place";
import {
  IN_THE_WAY,
  LAMP,
  WATER,
  WINDOW,
  encodeModel,
  type CityModel,
  type MeshData,
} from "@/scene/modelFormat";

const css = readFileSync("src/app/globals.css", "utf8");

// The art works some shapes out when it is first loaded, so every export
// starts from a clean set of modules, as the build script does.
const exportAfresh = async (): Promise<CityModel> => {
  vi.resetModules();
  const { exportCity } = await import("./export");
  return exportCity(css);
};

const MESHES = (model: CityModel): [string, MeshData][] => [
  ["city", model.city],
  ["casters", model.casters],
  ["sails", model.sails],
  ...Object.entries(model.robot).map(
    ([facing, mesh]) => [`robot ${facing}`, mesh] as [string, MeshData],
  ),
  ...Object.entries(model.cars).flatMap(([facing, cars]) =>
    cars.map((mesh, i) => [`car ${facing} ${i}`, mesh] as [string, MeshData]),
  ),
];

describe("the exported city", () => {
  let model: CityModel;
  beforeAll(async () => {
    model = await exportAfresh();
  }, 60_000);
  afterEach(() => vi.restoreAllMocks());

  it("has a part for every concept", () => {
    expect([...model.partIds].sort()).toEqual(
      conceptCards.map(({ id }) => id).sort(),
    );
    const triangles = new Map<number, number>();
    model.city.index.forEach((i) => {
      const part = model.city.parts[i];
      triangles.set(part, (triangles.get(part) ?? 0) + 1 / 3);
    });
    model.partIds.forEach((id, i) =>
      expect(triangles.get(i + 1) ?? 0, id).toBeGreaterThan(20),
    );
  });

  it("draws every car, the robot and the sails, with no broken numbers", () => {
    expect(Object.keys(model.cars)).toHaveLength(4);
    for (const [name, { positions, index }] of MESHES(model)) {
      expect(index.length, name).toBeGreaterThan(20);
      expect(positions.every(Number.isFinite), name).toBe(true);
    }
    Object.values(model.cars).forEach((cars) =>
      expect(cars).toHaveLength(LOOK_IDS.length),
    );
  });

  it("stands the cars and the robot on the ground about their middle", () => {
    const movers = [
      ...Object.values(model.cars).flat(),
      ...Object.values(model.robot),
    ];
    for (const { positions } of movers) {
      const axis = (k: number) => positions.filter((_, i) => i % 3 === k);
      for (const k of [0, 1]) {
        const [low, high] = [Math.min(...axis(k)), Math.max(...axis(k))];
        expect(Math.abs(low + high) / 2).toBeLessThan(0.15);
        expect(high - low).toBeLessThan(1.9);
      }
      expect(Math.min(...axis(2))).toBeLessThan(0.1);
    }
  });

  it("mounts every vehicle's wheels on its side, not in it", () => {
    const [TYRE, HUB] = ["59,42,24", "217,210,196"];
    model.cars.se.forEach(({ positions, colours }, i) => {
      const side = { tyre: -Infinity, body: -Infinity };
      for (let at = 0; at < positions.length; at += 3) {
        const colour = colours.slice(at, at + 3).join();
        if (colour === HUB) continue;
        const part = colour === TYRE ? "tyre" : "body";
        side[part] = Math.max(side[part], positions[at + 1]);
      }
      expect(side.tyre, LOOK_IDS[i]).toBeGreaterThan(side.body);
    });
  });

  it("holds the windmill's sails about their hub, clear of the city", () => {
    expect(model.hub.z).toBeGreaterThan(1.5);
    const reach = Math.max(...model.sails.positions.map(Math.abs));
    expect(reach).toBeGreaterThan(0.8);
    expect(reach).toBeLessThan(2.5);
  });

  it("keeps every building on its plot and off the ground", () => {
    const { city } = model;
    const lowest = Math.min(
      ...city.positions.filter(
        (_, i) => i % 3 === 2 && city.parts[(i - 2) / 3] > 0,
      ),
    );
    expect(lowest).toBeGreaterThanOrEqual(0);
    const tallest = Math.max(
      ...city.positions.filter(
        (_, i) => i % 3 === 2 && city.parts[(i - 2) / 3] > 0,
      ),
    );
    expect(tallest).toBeLessThan(9);
  });

  it("marks water, lamps and windows, and lists the street lamps", () => {
    const found = new Set(model.city.materials);
    [WATER, LAMP, WINDOW].forEach((m) => expect(found).toContain(m));
    expect(model.lamps.length).toBeGreaterThan(10);
  });

  it("marks what stands where the second city goes", () => {
    const { positions, parts, index } = model.city;
    const { col, row, cols, rows } = AWS_GROUND;
    const near = (at: number, margin: number) =>
      positions[at * 3] > col - margin &&
      positions[at * 3] < col + cols + margin &&
      positions[at * 3 + 1] > row - margin &&
      positions[at * 3 + 1] < row + rows + margin;
    let marked = 0;
    for (let i = 0; i < index.length; i += 3) {
      const corners = [...index.slice(i, i + 3)];
      const across = corners.map((at) => positions[at * 3]);
      const long = Math.max(...across) - Math.min(...across) > 50;
      const gone = corners.map((at) => parts[at] === IN_THE_WAY);
      expect(new Set(gone).size).toBe(1);
      if (gone[0]) {
        marked++;
        corners.forEach((at) => expect(near(at, 12)).toBe(true));
      } else if (!long) {
        // Nothing but the highway is left standing on the city's ground.
        corners.forEach((at) => expect(near(at, 0)).toBe(false));
      }
    }
    expect(marked).toBeGreaterThan(0);
  });

  it("fits its size limit, and is the same bytes every time", async () => {
    const bytes = encodeModel(model);
    expect(gzipSync(bytes, { level: 9 }).length).toBeLessThan(118_300);
    expect(encodeModel(await exportAfresh())).toEqual(bytes);
  }, 60_000);
});
