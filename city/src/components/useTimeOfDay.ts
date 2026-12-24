"use client";

import { useCallback, useEffect, useState } from "react";
import { TIMES, type TimeOfDay } from "@/scene/light";

export const TIME_KEY = "devops-city-time";

const stored = (): TimeOfDay => {
  try {
    const value = localStorage.getItem(TIME_KEY);
    return TIMES.find((time) => time === value) ?? "day";
  } catch {
    return "day";
  }
};

// The light the reader chose for the 3D city. It is kept for their next
// visit; where nothing can be stored it lasts as long as the page.
export function useTimeOfDay(): {
  readonly time: TimeOfDay;
  readonly next: () => void;
} {
  const [time, setTime] = useState<TimeOfDay>("day");
  useEffect(() => setTime(stored()), []);

  const next = useCallback(() => {
    const later = TIMES[(TIMES.indexOf(time) + 1) % TIMES.length];
    setTime(later);
    try {
      localStorage.setItem(TIME_KEY, later);
    } catch {
      // Nothing to be done; the choice still holds for this page.
    }
  }, [time]);

  return { time, next };
}
