import { useEffect, useState } from "react";
import type { CityScene } from "@/scene/CityScene";

// How the map runs on the device at hand, for whoever tries the second city
// out with ?fps=1: the pictures drawn in the last second, and the longest
// wait between two since the page settled.

const SETTLES = 2000; // ms, from when the 3D city is there

export function SpeedReadout({ scene }: { readonly scene: CityScene | null }) {
  const [speed, setSpeed] = useState<string | null>(null);
  useEffect(() => {
    setSpeed(null);
    let frame = 0;
    let last = 0;
    let since = 0;
    let drawn = 0;
    let longest = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // A page nobody is looking at gets no frames, which is no pause.
      if (document.hidden || !last) {
        last = since = now;
        drawn = 0;
        return;
      }
      longest = Math.max(longest, now - last);
      last = now;
      drawn += 1;
      if (now - since < 1000) return;
      const fps = Math.round((drawn * 1000) / (now - since));
      setSpeed(`${fps} fps, longest ${Math.round(longest)} ms`);
      since = now;
      drawn = 0;
    };
    const id = setTimeout(() => (frame = requestAnimationFrame(tick)), SETTLES);
    // The page coming back starts the count again.
    const onHidden = () => (last = 0);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      clearTimeout(id);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [scene]);

  return (
    <p className="speed-readout" data-speed="" aria-hidden="true">
      {speed ?? "Measuring…"}
    </p>
  );
}
