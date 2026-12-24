// How many pixels the scene draws for each of the page's. Fewer is softer
// and faster, and on a phone this decides the frame rate more than anything
// else does.

// Just under 30, which a phone saving its battery is held to.
const SMOOTH_FPS = 29.5;
const DENSITIES = [2, 1.5, 1];

// A phone packs its pixels too tightly for the last half to show, and the
// first draft held only 30 frames a second on one at full density.
export const firstDensity = (devicePixelRatio: number, phone: boolean) =>
  Math.min(devicePixelRatio, phone ? 1.5 : 2);

// The density to go on with after a stretch at `averageFps`. It only ever
// falls: rising again would make the picture flicker between two looks.
export const nextDensity = (density: number, averageFps: number): number =>
  averageFps >= SMOOTH_FPS
    ? density
    : (DENSITIES.find((step) => step < density) ?? density);
