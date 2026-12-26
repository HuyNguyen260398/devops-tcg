import { artFor } from "@/art/registry";
import type { Camera, Viewport } from "./camera";
import type { Bounds } from "./iso";
import type { WorldBuilding } from "./world";

// World pixels to spare round a drawing: its outline, its shadow, and the few
// things that reach past its plot, such as leaves and sails.
const SPARE = 48;

// The part of the world a building's drawing can cover.
export const drawnBounds = (building: WorldBuilding): Bounds => {
  const xs = building.ground.map(({ x }) => x);
  const ys = building.ground.map(({ y }) => y);
  return {
    minX: Math.min(...xs) - SPARE,
    maxX: Math.max(...xs) + SPARE,
    minY: Math.min(...ys) - artFor(building.concept.id).top(building) - SPARE,
    maxY: Math.max(...ys) + SPARE,
  };
};

export const isOnScreen = (
  { minX, maxX, minY, maxY }: Bounds,
  { x, y, zoom }: Camera,
  { width, height }: Viewport,
): boolean =>
  maxX * zoom + x >= 0 &&
  minX * zoom + x <= width &&
  maxY * zoom + y >= 0 &&
  minY * zoom + y <= height;
