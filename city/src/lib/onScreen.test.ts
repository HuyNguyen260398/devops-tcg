import { describe, expect, it } from "vitest";
import { drawnBounds, isOnScreen } from "./onScreen";
import { buildingById } from "./world";

const view = { width: 320, height: 700 };
const box = { minX: 100, maxX: 200, minY: 100, maxY: 200 };

describe("what the camera can see", () => {
  it("keeps a drawing that is even partly on screen", () => {
    expect(isOnScreen(box, { x: 0, y: 0, zoom: 1 }, view)).toBe(true);
    expect(isOnScreen(box, { x: -190, y: 0, zoom: 1 }, view)).toBe(true);
    expect(isOnScreen(box, { x: 210, y: 590, zoom: 1 }, view)).toBe(true);
  });

  it("drops one past any edge", () => {
    for (const [x, y] of [
      [-201, 0],
      [221, 0],
      [0, -201],
      [0, 601],
    ])
      expect(isOnScreen(box, { x, y, zoom: 1 }, view), `${x},${y}`).toBe(false);
  });

  it("measures at the camera's zoom", () => {
    expect(isOnScreen(box, { x: 0, y: 0, zoom: 4 }, view)).toBe(false);
  });

  it("counts a building's full height", () => {
    const church = buildingById("well-architected-framework")!;
    const ground = Math.min(...church.ground.map(({ y }) => y));
    expect(drawnBounds(church).minY).toBeLessThan(ground - 90);
  });
});
