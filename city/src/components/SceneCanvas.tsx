"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import type { Camera, Viewport } from "@/lib/camera";
import type { CityScene } from "@/scene/CityScene";
import type { Walker } from "./useWalker";

interface SceneCanvasProps {
  readonly canvasRef: (element: HTMLCanvasElement | null) => void;
  readonly scene: CityScene | null;
  readonly camera: Camera | null;
  readonly viewport: Viewport | null;
  // Whether the map is gliding to `camera` rather than already there.
  readonly flying: boolean;
  // Whether that glide is a journey to another city.
  readonly travelling?: boolean;
  // The SVG group the camera moves. While it glides, only it knows where the
  // map is.
  readonly world: RefObject<SVGGElement>;
  readonly walker?: Pick<Walker, "tile" | "facing" | "walking" | "stance">;
  // Whether anything moves by itself, and since when it has.
  readonly moving: boolean;
  readonly seconds: () => number;
}

// The map glides for --fly (450ms); a little more covers its last frame.
const FLIGHT = 600;
// A journey glides for 1600ms.
const JOURNEY = 1750;

// The 3D city's canvas, under the map. It is a picture only: the SVG above it
// takes every tap and says every name.
export function SceneCanvas({
  canvasRef,
  scene,
  camera,
  viewport,
  flying,
  travelling = false,
  world,
  walker,
  moving,
  seconds,
}: SceneCanvasProps) {
  const { stance, tile, facing, walking } = walker ?? {};
  const latest = useRef({ camera, flying });

  useLayoutEffect(() => {
    latest.current = { camera, flying };
    scene?.refresh(travelling ? JOURNEY : flying ? FLIGHT : 0);
    // The robot's steps too: under reduced motion nothing else draws them.
  }, [scene, camera, flying, travelling, tile, facing, walking]);

  useLayoutEffect(() => {
    scene?.follow(() => {
      const now = latest.current;
      return now.flying && world.current
        ? cameraIn(getComputedStyle(world.current).transform, now.camera)
        : now.camera;
    });
  }, [scene, world]);

  useLayoutEffect(() => {
    if (viewport) scene?.setViewport(viewport);
  }, [scene, viewport]);

  useLayoutEffect(
    () => scene?.setMoving(moving, seconds()),
    [scene, moving, seconds],
  );

  useLayoutEffect(() => {
    if (stance) scene?.followRobot(stance);
  }, [scene, stance]);
  return (
    <canvas
      ref={canvasRef}
      className="city-scene absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

// The camera a computed transform stands for: matrix(zoom, 0, 0, zoom, x, y).
export const cameraIn = (
  transform: string,
  otherwise: Camera | null,
): Camera | null => {
  const numbers = /^matrix\(([^)]+)\)$/.exec(transform)?.[1].split(",");
  if (!numbers) return otherwise;
  const [zoom, , , , x, y] = numbers.map(Number);
  return { x, y, zoom };
};
