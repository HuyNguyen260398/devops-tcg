"use client";

import { useEffect, useRef } from "react";
import type { CityScene } from "@/scene/CityScene";
import type { TimeOfDay } from "@/scene/light";
import { useTimeOfDay } from "./useTimeOfDay";

const NAMES: Record<TimeOfDay, string> = {
  day: "Day",
  dusk: "Dusk",
  night: "Night",
};
// A sun, a sun going down, and a moon.
const ICONS: Record<TimeOfDay, string> = {
  day: "M10 6.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M10 2v1M10 17v1M2 10h1M17 10h1M4.3 4.3l.7.7M15 15l.7.7M15.7 4.3l-.7.7M5 15l-.7.7",
  dusk: "M6 13a4 4 0 0 1 8 0M2 13h16M5 17h10M10 4v2M3.6 6.6l1.4 1.4M16.4 6.6L15 8",
  night: "M16 11.8A6.8 6.8 0 0 1 8.2 4a6.8 6.8 0 1 0 7.8 7.8z",
};

// Steps the 3D city through day, dusk and night.
export function TimeButton({
  scene,
  fades,
}: {
  readonly scene: CityScene;
  // Whether a change of light may take its time. Off under reduced motion.
  readonly fades: boolean;
}) {
  const { time, next } = useTimeOfDay();
  const chosen = useRef(false);

  useEffect(
    // The light a visit opens with is simply there.
    () => scene.setTime(time, !fades || !chosen.current),
    [scene, time, fades],
  );

  return (
    <button
      type="button"
      className="map-button"
      aria-label={`Time of day: ${NAMES[time]}`}
      title="Change the time of day"
      onClick={() => {
        chosen.current = true;
        next();
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 20 20">
        <path d={ICONS[time]} />
      </svg>
    </button>
  );
}
