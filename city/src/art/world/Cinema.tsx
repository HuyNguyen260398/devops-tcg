import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { ledge, palm, PalmParts, Shadow, strokes } from "./parts";

// Serverless: a Havana picture house in stepped art deco. Its lamps come on
// when a ticket is sold and go out after the last show, so nobody pays to
// light an empty room.
const HALL: Block = { u: 0.34, v: 0.16, w: 1.36, d: 1.0, h: 0.86 };
const FRONT: Block = { u: 0.2, v: 1.16, w: 1.6, d: 0.26, h: 1.08 };
const STEPS: readonly Block[] = [
  { u: 0.46, v: 1.16, z: 1.08, w: 1.08, d: 0.26, h: 0.2 },
  { u: 0.7, v: 1.16, z: 1.28, w: 0.6, d: 0.26, h: 0.2 },
];
const MARQUEE: Block = { u: 0.36, v: 1.42, z: 0.5, w: 1.28, d: 0.36, h: 0.17 };
const FIN: Block = { u: 0.95, v: 1.42, z: 0.67, w: 0.1, d: 0.34, h: 1.34 };
const DOORS = [0.42, 0.68, 0.94];
const POSTERS = [0.07, 1.33];
const BULBS = [0.1, 0.28, 0.46, 0.64, 0.82, 1.0, 1.18];

// The letters of CINE in a unit square, x to the right and y up.
const LETTERS: ReadonlyArray<ReadonlyArray<readonly [number, number][]>> = [
  [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
  ],
  [
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  [
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  ],
  [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0.5],
      [0.8, 0.5],
    ],
  ],
];

// The fin's broad side reads from its street edge back to the wall.
const lettering = (frame: Frame) =>
  strokes(
    frame,
    LETTERS.flatMap((letter, i) =>
      letter.map((line) =>
        line.map(([x, y]) => ({
          u: FIN.u + FIN.w,
          v: FIN.v + FIN.d - 0.08 - x * 0.18,
          z: FIN.z! + FIN.h - 0.12 - i * 0.31 - (1 - y) * 0.2,
        })),
      ),
    ),
  );

const bulbs = (frame: Frame) =>
  BULBS.map((at) => {
    const { x, y } = project(frame, {
      u: MARQUEE.u + at,
      v: MARQUEE.v + MARQUEE.d,
      z: MARQUEE.z! + MARQUEE.h / 2,
    });
    return `M ${x - 1.5} ${y} a 1.5 1.5 0 1 0 3 0 a 1.5 1.5 0 1 0 -3 0 Z`;
  }).join(" ");

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.2, v: 0.16, w: 1.6, d: 1.6, h: 0 }).top,
  hall: box(frame, HALL),
  roof: ledge(frame, HALL, { out: 0.03, h: 0.06 }),
  bands: strokes(
    frame,
    [0.3, 0.42, 0.54].map((z) => [
      { u: HALL.u + HALL.w, v: HALL.v + 0.12, z },
      { u: HALL.u + HALL.w, v: HALL.v + HALL.d, z },
    ]),
  ),
  front: box(frame, FRONT),
  steps: STEPS.map((step) => box(frame, step)),
  flutes: strokes(
    frame,
    [0.56, 0.8, 1.2, 1.44].map((u) => [
      { u, v: FRONT.v + FRONT.d, z: 0.74 },
      { u, v: FRONT.v + FRONT.d, z: u > 0.7 && u < 1.3 ? 1.4 : 1.2 },
    ]),
  ),
  doors: DOORS.map((at) =>
    opening(frame, FRONT, "left", { at, width: 0.22, bottom: 0, height: 0.4 }),
  ),
  posters: POSTERS.map((at) =>
    opening(frame, FRONT, "left", {
      at,
      width: 0.2,
      bottom: 0.14,
      height: 0.32,
    }),
  ),
  marquee: box(frame, MARQUEE),
  bulbs: bulbs(frame),
  fin: box(frame, FIN),
  letters: lettering(frame),
  booth: box(frame, { u: 0.3, v: 1.76, w: 0.22, d: 0.2, h: 0.36 }),
  hatch: opening(frame, { u: 0.3, v: 1.76, w: 0.22, d: 0.2, h: 0.36 }, "left", {
    at: 0.05,
    width: 0.12,
    bottom: 0.17,
    height: 0.12,
  }),
  palm: palm(frame, { u: 0.12, v: 1.84, h: 1.1 }),
});

function Cinema({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.hall} fill="world-aqua" />
        <Solid faces={g.roof} fill="world-cream" />
        <g className="detail">
          <Line d={g.bands} />
        </g>
        <Solid faces={g.front} fill="world-aqua" />
        {g.steps.map((faces, i) => (
          <Solid
            key={i}
            faces={faces}
            fill={i === 0 ? "world-cream" : "world-coral"}
          />
        ))}
        {g.doors.map((d) => (
          <Shape key={d} d={d} fill="world-lamp" shade="left" />
        ))}
        <g className="detail">
          <Line d={g.flutes} />
          {g.posters.map((d, i) => (
            <Shape
              key={d}
              d={d}
              fill={i === 0 ? "world-red" : "world-blue"}
              shade="left"
            />
          ))}
        </g>
        <Solid faces={g.marquee} fill="world-coral" top="world-cream" />
        <g className="detail">
          <Shape d={g.bulbs} fill="world-lamp" className="cinema-bulbs" />
        </g>
        <Solid faces={g.fin} fill="world-red" />
        <g className="detail">
          <Line d={g.letters} className="cinema-letters" />
          <Solid faces={g.booth} fill="world-cream" top="world-coral" />
          <Shape d={g.hatch} fill="world-lamp" shade="left" />
        </g>
        <PalmParts part={g.palm} />
      </g>
    </>
  );
}

export const CINEMA: ArtEntry = {
  Art: Cinema,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
