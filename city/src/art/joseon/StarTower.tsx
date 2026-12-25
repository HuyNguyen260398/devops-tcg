import type { WorldBuilding } from "@/lib/world";
import {
  ball,
  box,
  onCylinder,
  plotFrame,
  polysIn,
  project,
  ring,
  riseOf,
  taper,
  type Frame,
  type Point3,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { pot, PotParts, Shadow, strokes } from "./parts";

// Observability: a star tower with three instruments at its foot, each telling
// a different thing about the same sky. The rain gauge counts (metrics), the
// written tablets say what happened and when (logs), and the ringed sphere
// follows one star all the way across (traces).
const TOWER = { u: 0.84, v: 0.78 } as const;
const PARTS = [
  { z: 0.16, r: 0.46, top: 0.36, h: 0.7 },
  { z: 0.86, r: 0.36, top: 0.28, h: 0.62 },
] as const;
const HEAD = 1.48;

const geometry = (frame: Frame) => {
  const [low, high] = PARTS;
  const course = (part: (typeof PARTS)[number], t: number) => {
    const r = part.r + (part.top - part.r) * t;
    const points = Array.from({ length: 9 }, (_, i) =>
      onCylinder(
        frame,
        { ...TOWER, z: part.z, r },
        (Math.PI * i) / 8,
        part.h * t,
      ),
    );
    return `M ${points.map(({ x, y }) => `${x} ${y}`).join(" L ")}`;
  };
  const sphere: Point3 = { u: 1.62, v: 1.36, z: 0.58 };
  const loop = (tilt: number, wide: number) =>
    `M ${Array.from({ length: 17 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const c = project(frame, sphere);
      const [x, y] = [Math.cos(a) * 10, Math.sin(a) * 10 * wide];
      return `${c.x + x * Math.cos(tilt) - y * Math.sin(tilt)} ${
        c.y + x * Math.sin(tilt) + y * Math.cos(tilt)
      }`;
    }).join(" L ")}`;
  const tablet = (i: number) => ({
    u: 0.86 + i * 0.03,
    v: 1.5 + i * 0.12,
    w: 0.42,
    d: 0.05,
    h: 0.4,
  });
  return {
    shadow: box(frame, { u: 0.36, v: 0.3, w: 1.2, d: 1.0, h: 0 }).top,
    slabs: [
      box(frame, { u: 0.26, v: 0.2, w: 1.16, d: 1.16, h: 0.08 }),
      box(frame, { u: 0.34, v: 0.28, z: 0.08, w: 1.0, d: 1.0, h: 0.08 }),
    ],
    low: taper(frame, { ...TOWER, ...low }),
    high: taper(frame, { ...TOWER, ...high }),
    courses: [
      ...[0.25, 0.5, 0.75, 1].map((t) => course(low, t)),
      ...[0.33, 0.66].map((t) => course(high, t)),
    ].join(" "),
    window: [
      onCylinder(frame, { ...TOWER, z: 0.72, r: 0.37 }, 1.32, 0),
      onCylinder(frame, { ...TOWER, z: 0.72, r: 0.37 }, 1.82, 0),
      onCylinder(frame, { ...TOWER, z: 0.72, r: 0.36 }, 1.82, 0.26),
      onCylinder(frame, { ...TOWER, z: 0.72, r: 0.36 }, 1.32, 0.26),
    ],
    // The square well-head the astronomers stood in.
    head: [
      box(frame, { u: 0.56, v: 0.5, z: HEAD, w: 0.56, d: 0.56, h: 0.09 }),
      box(frame, {
        u: 0.6,
        v: 0.54,
        z: HEAD + 0.09,
        w: 0.48,
        d: 0.48,
        h: 0.09,
      }),
    ],
    well: box(frame, {
      u: 0.68,
      v: 0.62,
      z: HEAD + 0.18,
      w: 0.32,
      d: 0.32,
      h: 0,
    }).top,
    gaugeBase: box(frame, { u: 0.22, v: 1.5, w: 0.34, d: 0.34, h: 0.18 }),
    gauge: pot(frame, { u: 0.39, v: 1.67, z: 0.18 }, { r: 0.11, h: 0.34 }),
    marks: strokes(
      frame,
      [0.28, 0.36, 0.44].map((z) => [
        { u: 0.42, v: 1.79, z },
        { u: 0.49, v: 1.74, z },
      ]),
    ),
    rod: strokes(frame, [
      [
        { u: 0.39, v: 1.67, z: 0.5 },
        { u: 0.39, v: 1.67, z: 0.74 },
      ],
    ]),
    tablets: [0, 1].map((i) => box(frame, tablet(i))),
    script: strokes(
      frame,
      [0.1, 0.2, 0.3].map((z, i) => [
        { u: 0.95, v: 1.67, z },
        { u: i === 0 ? 1.1 : 1.25, v: 1.67, z },
      ]),
    ),
    stand: box(frame, { u: 1.48, v: 1.22, w: 0.28, d: 0.28, h: 0.14 }),
    stem: strokes(frame, [
      [
        { u: 1.62, v: 1.36, z: 0.14 },
        { u: 1.62, v: 1.36, z: 0.3 },
      ],
      [
        { u: 1.5, v: 1.36, z: 0.14 },
        { u: 1.62, v: 1.36, z: 0.26 },
        { u: 1.74, v: 1.36, z: 0.14 },
      ],
    ]),
    rim: ring(frame, { ...TOWER, z: 0.16, r: 0.48 }),
    star: ball(frame, { ...sphere, r: 0.07 }),
    loops: [loop(0.35, 1), loop(0.35, 0.34), loop(-0.9, 0.34)].join(" "),
    peak: [project(frame, { u: 0.84, v: 0.78, z: HEAD + 0.22 })],
  };
};

function StarTower({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        {g.slabs.map((faces, i) => (
          <Solid key={i} faces={faces} fill="joseon-granite" />
        ))}
        <Shape d={g.rim} fill="joseon-stone" shade="top" />
        <Shape d={g.low} fill="joseon-stone" shade="left" />
        <Shape d={g.high} fill="joseon-stone" shade="left" />
        <g className="detail joseon-fine">
          <Line d={g.courses} />
        </g>
        <Shape points={g.window} fill="joseon-coal" />
        {g.head.map((faces, i) => (
          <Solid key={i} faces={faces} fill="joseon-stone" />
        ))}
        <Shape points={g.well} fill="joseon-coal" shade="top" />
        <Solid faces={g.gaugeBase} fill="joseon-granite" />
        <PotParts part={g.gauge} fill="joseon-bronze" mouth="joseon-water" />
        <g className="detail joseon-fine">
          <Line d={g.marks} />
        </g>
        <Line d={g.rod} />
        <Solid faces={g.stand} fill="joseon-granite" />
        <Line d={g.stem} className="joseon-bar" />
        <Shape d={g.star} fill="joseon-gold" />
        <Line d={g.loops} className="joseon-hoop" />
        <g className="joseon-fine">
          {g.tablets.map((faces, i) => (
            <Solid key={i} faces={faces} fill="joseon-paper" />
          ))}
        </g>
        <g className="detail joseon-fine">
          <Line d={g.script} />
        </g>
      </g>
    </>
  );
}

export const STAR_TOWER: ArtEntry = {
  Art: StarTower,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
