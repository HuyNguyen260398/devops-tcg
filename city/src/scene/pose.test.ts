import { OrthographicCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { CITY_SIZE } from "@/data/cityGrid";
import { toScreen } from "@/lib/iso";
import { poseFor, toWorld, VIEW } from "./pose";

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
