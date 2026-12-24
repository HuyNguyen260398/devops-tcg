// The light over the city at each time of day. These are strengths of light,
// not paint, so they are the one set of colours that are not theme tokens.

export const TIMES = ["day", "dusk", "night"] as const;
export type TimeOfDay = (typeof TIMES)[number];

// Red, green and blue light; 1 is full strength.
export type Rgb = readonly [number, number, number];

export interface Light {
  readonly sun: Rgb;
  // From above, and thrown back up off the sand.
  readonly sky: Rgb;
  readonly bounce: Rgb;
  // How brightly the lamps and windows burn, 0 to 1.
  readonly lamps: number;
}

// What burns after dark: the glass of a lamp and of a window that is lit up,
// as light, and the glow each thing throws, as a colour.
export const LAMP_LIGHT: Rgb = [1.6, 1.05, 0.42];
export const WINDOW_LIGHT: Rgb = [1.35, 0.8, 0.28];
export const GLOW = {
  lampPool: "#ff9a3c",
  lampHalo: "#ffc060",
  headlight: "#ffe2a0",
} as const;

const LIGHT: Record<TimeOfDay, Light> = {
  day: {
    sun: [1.02, 0.9, 0.68],
    sky: [0.42, 0.48, 0.58],
    bounce: [0.34, 0.3, 0.24],
    lamps: 0,
  },
  dusk: {
    sun: [1.05, 0.52, 0.26],
    sky: [0.3, 0.28, 0.45],
    bounce: [0.24, 0.19, 0.2],
    lamps: 0.55,
  },
  night: {
    sun: [0.05, 0.08, 0.17],
    sky: [0.065, 0.085, 0.19],
    bounce: [0.04, 0.04, 0.07],
    lamps: 1,
  },
};

export const lightFor = (time: TimeOfDay): Light => LIGHT[time];

export const blendLight = (from: Light, to: Light, t: number): Light => {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const mix = (a: number, b: number) => a + (b - a) * t;
  const rgb = (a: Rgb, b: Rgb): Rgb => [
    mix(a[0], b[0]),
    mix(a[1], b[1]),
    mix(a[2], b[2]),
  ];
  return {
    sun: rgb(from.sun, to.sun),
    sky: rgb(from.sky, to.sky),
    bounce: rgb(from.bounce, to.bounce),
    lamps: mix(from.lamps, to.lamps),
  };
};
