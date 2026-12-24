import { OrthographicCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { CITY_SIZE } from "@/data/cityGrid";
import { toScreen } from "@/lib/iso";
import { flightAt, poseFor, toWorld, VIEW } from "./pose";

const { cols, rows } = CITY_SIZE;
const PLACES = [
  { u: 0, v: 0, z: 0 },
  { u: cols, v: 0, z: 0 },
  { u: cols, v: rows, z: 0 },
  { u: 0, v: rows, z: 0 },
  { u: 12, v: 20, z: 3 },
];

describe("the 3D camera", () => {
  const cases = [
    { width: 320, height: 700 },
    { width: 1280, height: 800 },
  ].flatMap((viewport) => [0.35, 1, 2.5].map((zoom) => ({ viewport, zoom })));

  it.each(cases)(
    "puts every place where the map does: $viewport.width wide at zoom $zoom",
    ({ viewport, zoom }) => {
      const map = { x: 37 - 100 * zoom, y: 91 - 400 * zoom, zoom };
      const { target, halfWidth, halfHeight } = poseFor(map, viewport);
      const camera = new OrthographicCamera(
        -halfWidth,
        halfWidth,
        halfHeight,
        -halfHeight,
        1,
        400,
      );
      camera.position.set(...target).addScaledVector(new Vector3(...VIEW), 150);
      camera.lookAt(...target);
      camera.updateMatrixWorld();

      for (const place of PLACES) {
        const flat = toScreen({ col: place.u, row: place.v });
        const seen = new Vector3(...toWorld(place)).project(camera);
        const x = ((seen.x + 1) / 2) * viewport.width;
        const y = ((1 - seen.y) / 2) * viewport.height;
        expect(Math.abs(x - (flat.x * zoom + map.x))).toBeLessThan(1);
        expect(
          Math.abs(y - ((flat.y - place.z * 32) * zoom + map.y)),
        ).toBeLessThan(1);
      }
    },
  );
});

describe("a flight between two views", () => {
  const from = { x: 0, y: 100, zoom: 1 };
  const to = { x: 200, y: -100, zoom: 2 };

  it("starts and ends where it should, and stays there", () => {
    expect(flightAt(from, to, 0)).toEqual(from);
    expect(flightAt(from, to, 1)).toEqual(to);
    expect(flightAt(from, to, -1)).toEqual(from);
    expect(flightAt(from, to, 3)).toEqual(to);
  });

  it("glides as the map's stylesheet does", () => {
    // cubic-bezier(0.22, 0.61, 0.36, 1) half way through.
    const eased = 0.8729;
    const half = flightAt(from, to, 0.5);
    expect(half.x / 200).toBeCloseTo(eased, 2);
    expect(half.y).toBeCloseTo(100 - 200 * eased, 0);
    expect(half.zoom - 1).toBeCloseTo(eased, 2);
  });
});
