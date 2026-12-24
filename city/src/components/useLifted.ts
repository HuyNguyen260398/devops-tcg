"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type FocusEvent,
  type PointerEvent,
} from "react";
import type { CityScene } from "@/scene/CityScene";

const idAt = (target: EventTarget): string | null =>
  (target as Element)
    .closest("[data-building]")
    ?.getAttribute("data-building") ?? null;

// Tells the 3D city which buildings stand raised: the one under the pointer,
// the one in keyboard focus and the open one, as globals.css does for the
// drawn ones, and which of them wear a ring. Hand the handlers to the map.
export function useLifted(scene: CityScene | null, openId: string | null) {
  const hovered = useRef<string | null>(null);
  const focused = useRef<string | null>(null);

  const tell = useCallback(() => {
    const known = (ids: (string | null)[]) =>
      ids.filter((id): id is string => id !== null);
    const ringed = known([focused.current, openId]);
    scene?.lift(known([hovered.current, ...ringed]), ringed);
  }, [scene, openId]);
  useEffect(tell, [tell]);

  const onPointerOver = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      // A finger does not hover.
      const id = event.pointerType === "touch" ? null : idAt(event.target);
      if (id === hovered.current) return;
      hovered.current = id;
      tell();
    },
    [tell],
  );
  const onPointerLeave = useCallback(() => {
    hovered.current = null;
    tell();
  }, [tell]);
  const onFocus = useCallback(
    (event: FocusEvent<SVGSVGElement>) => {
      focused.current = event.target.matches(":focus-visible")
        ? idAt(event.target)
        : null;
      tell();
    },
    [tell],
  );
  const onBlur = useCallback(() => {
    focused.current = null;
    tell();
  }, [tell]);

  return { onPointerOver, onPointerLeave, onFocus, onBlur };
}
