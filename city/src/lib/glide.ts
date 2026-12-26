import type { ScreenPoint } from "./iso";

// A finger that lifts while it is still moving leaves the map gliding.

export interface Sample extends ScreenPoint {
  // When the finger was there, in milliseconds.
  readonly t: number;
}

// Only the last moments of a drag say how fast it was when it ended.
export const RECENT = 100;
// Pixels a millisecond: slower than this the finger had stopped, and nothing
// on a screen wants to go faster than the other.
const SLOWEST = 0.15;
const FASTEST = 4;
// How long the glide takes to lose about two thirds of its speed.
const FADE = 260;
// A glide this slow has ended.
const ENDED = 0.02;

const STILL: ScreenPoint = { x: 0, y: 0 };

export const recent = (samples: readonly Sample[], now: number): Sample[] =>
  samples.filter(({ t }) => now - t <= RECENT);

// How fast the finger was going as it lifted, or null if it was not.
export const speedAtLift = (
  samples: readonly Sample[],
  now: number,
): ScreenPoint | null => {
  const last = recent(samples, now);
  if (last.length < 2) return null;
  const from = last[0];
  const to = last[last.length - 1];
  // To now, not to the last sample: a finger that rests before it lifts sends
  // no more of them. At least a frame, or two samples at once would fling it.
  const took = Math.max(16, now - from.t);
  const speed = { x: (to.x - from.x) / took, y: (to.y - from.y) / took };
  const size = Math.hypot(speed.x, speed.y);
  if (size < SLOWEST) return null;
  const scale = Math.min(1, FASTEST / size);
  return { x: speed.x * scale, y: speed.y * scale };
};

// The next `ms` of a glide: how far it moves and how fast it goes on, or null
// once it has ended.
export const glideOn = (
  speed: ScreenPoint,
  ms: number,
): { readonly by: ScreenPoint; readonly speed: ScreenPoint | null } => {
  const left = Math.exp(-ms / FADE);
  const next = { x: speed.x * left, y: speed.y * left };
  const far = FADE * (1 - left);
  return {
    by: ms > 0 ? { x: speed.x * far, y: speed.y * far } : STILL,
    speed: Math.hypot(next.x, next.y) < ENDED ? null : next,
  };
};
