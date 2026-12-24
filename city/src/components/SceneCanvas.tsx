"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import type { Camera, Viewport } from "@/lib/camera";
import type { CityScene } from "@/scene/CityScene";

interface SceneCanvasProps {
  readonly canvasRef: (element: HTMLCanvasElement | null) => void;
  readonly scene: CityScene | null;
  readonly camera: Camera | null;
  readonly viewport: Viewport | null;
  // Whether the map is gliding to `camera` rather than already there.
  readonly flying: boolean;
  // The SVG group the camera moves. While it glides, only it knows where the
  // map is.
  readonly world: RefObject<SVGGElement>;
}

// The map glides for --fly (450ms); a little more covers its last frame.
const FLIGHT = 600;

// The 3D city's canvas, under the map. It is a picture only: the SVG above it
// takes every tap and says every name.
export function SceneCanvas({
  canvasRef,
  scene,
  camera,
  viewport,
  flying,
  world,
}: SceneCanvasProps) {
  const latest = useRef({ camera, flying });

  useLayoutEffect(() => {
    latest.current = { camera, flying };
    scene?.refresh(flying ? FLIGHT : 0);
  }, [scene, camera, flying]);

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
