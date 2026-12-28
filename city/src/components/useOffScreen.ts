"use client";

import { useLayoutEffect, useMemo, type RefObject } from "react";
import type { Camera, Viewport } from "@/lib/camera";
import { drawnBounds, isOnScreen } from "@/lib/onScreen";
import type { TownBuilding } from "@/towns/town";

// Marks the buildings the camera cannot see, for CSS to leave their drawings
// out. Written straight to the elements, and only on a change, so a pan
// renders no building again.
export function useOffScreen(
  buildings: readonly TownBuilding[],
  world: RefObject<SVGGElement>,
  camera: Camera | null,
  viewport: Viewport | null,
  on: boolean,
) {
  const known = useMemo(
    () =>
      new Map(
        buildings.map((building) => [building.id, drawnBounds(building)]),
      ),
    [buildings],
  );
  // Before the paint, so nothing arrives late at the edge.
  useLayoutEffect(() => {
    if (!camera || !viewport) return;
    world.current
      ?.querySelectorAll<SVGGElement>("[data-building]")
      .forEach((element) => {
        const bounds = known.get(element.dataset.building ?? "");
        const off = on && !!bounds && !isOnScreen(bounds, camera, viewport);
        if (off !== element.hasAttribute("data-off-screen"))
          element.toggleAttribute("data-off-screen", off);
      });
  }, [known, world, camera, viewport, on]);
}
