import type { WorldBuilding } from "@/lib/world";
import {
  ball,
  box,
  gable,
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
import {
  Fine,
  ledge,
  Openings,
  pitched,
  PitchedParts,
  Shadow,
  strokes,
  windows,
} from "./parts";

// Least privilege: a London police station, blue lamp over the door. An
// officer signs out one key from the board outside, for one door, and brings
// it back at the end of the shift.
const LOWER: Block = { u: 0.2, v: 0.18, w: 1.6, d: 0.8, h: 0.52 };
const UPPER: Block = { ...LOWER, z: 0.58, h: 0.5 };
const PORCH: Block = { u: 0.8, v: 0.98, w: 0.4, d: 0.16, h: 0.56 };
const BAYS = [0.12, 0.36, 1.08, 1.32];
const BOARD: Block = { u: 0.24, v: 1.5, z: 0.2, w: 0.56, d: 0.05, h: 0.42 };
const BODY: Block = { u: 1.1, v: 1.44, z: 0.06, w: 0.74, d: 0.32, h: 0.13 };
const HOOKS = [0.36, 0.52, 0.68];

// A key hanging on the board: a bow, a shank and two teeth.
const key = (frame: Frame, u: number, z: number) => {
  const { x, y } = project(frame, { u, v: BOARD.v + BOARD.d, z });
  return `M ${x - 1.7} ${y + 1.7} a 1.7 1.7 0 1 0 3.4 0 a 1.7 1.7 0 1 0 -3.4 0 M ${x} ${y + 3.4} l 0 4.4 l 1.8 0.8 M ${x} ${y + 6} l 1.8 0.8`;
};

const wheel = (frame: Frame, u: number) => {
  const { x, y } = project(frame, { u, v: BODY.v + BODY.d, z: 0.08 });
  return `M ${x - 2.6} ${y} a 2.6 2.9 0 1 0 5.2 0 a 2.6 2.9 0 1 0 -5.2 0 Z`;
};

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...LOWER, d: 1.0, h: 0 }).top,
  lower: box(frame, LOWER),
  band: ledge(frame, LOWER, { out: 0.03, h: 0.06 }),
  upper: box(frame, UPPER),
  roof: pitched(frame, UPPER, { rise: 0.42, axis: "u" }),
  chimneys: [0.3, 1.52].map((u) =>
    box(frame, { u, v: 0.5, z: 1.4, w: 0.16, d: 0.16, h: 0.3 }),
  ),
  low: windows(
    frame,
    LOWER,
    "left",
    { ats: BAYS, bottoms: [0.14], width: 0.15, height: 0.2 },
    true,
  ),
  high: windows(frame, UPPER, "left", {
    ats: [0.12, 0.36, 0.72, 1.08, 1.32],
    bottoms: [0.12],
    width: 0.15,
    height: 0.26,
  }),
  side: [LOWER, UPPER].flatMap((block) =>
    windows(frame, block, "right", {
      ats: [0.14, 0.5],
      bottoms: [0.13],
      width: 0.16,
      height: 0.25,
    }),
  ),
  porch: box(frame, PORCH),
  pediment: gable(
    frame,
    { ...PORCH, u: 0.76, w: 0.48, d: 0.2 },
    { rise: 0.2, axis: "v" },
  ),
  door: opening(
    frame,
    PORCH,
    "left",
    { at: 0.1, width: 0.2, bottom: 0, height: 0.34 },
    { arch: true },
  ),
  step: box(frame, { u: 0.84, v: 1.14, w: 0.32, d: 0.12, h: 0.06 }),
  // The blue lamp on its own post by the door.
  post: box(frame, { u: 1.3, v: 1.2, w: 0.05, d: 0.05, h: 0.6 }),
  lamp: ball(frame, { u: 1.325, v: 1.225, z: 0.7, r: 0.1 }),
  cap: box(frame, { u: 1.28, v: 1.18, z: 0.81, w: 0.09, d: 0.09, h: 0.04 }),
  legs: [0.28, 0.72].map((u) =>
    box(frame, { u, v: 1.5, w: 0.05, d: 0.05, h: 0.2 }),
  ),
  board: box(frame, BOARD),
  hooks: strokes(
    frame,
    HOOKS.map((u) => [
      { u: u - 0.03, v: 1.55, z: 0.55 },
      { u: u + 0.03, v: 1.55, z: 0.55 },
    ]),
  ),
  keys: [key(frame, HOOKS[0], 0.54), key(frame, HOOKS[2], 0.54)].join(" "),
  desk: box(frame, { u: 0.36, v: 1.68, w: 0.3, d: 0.18, h: 0.16 }),
  book: box(frame, { u: 0.42, v: 1.72, z: 0.16, w: 0.18, d: 0.1, h: 0.025 })
    .top,
  // A patrol car.
  body: box(frame, BODY),
  cabin: box(frame, { u: 1.26, v: 1.47, z: 0.19, w: 0.36, d: 0.26, h: 0.12 }),
  light: box(frame, { u: 1.41, v: 1.53, z: 0.31, w: 0.06, d: 0.14, h: 0.05 }),
  checks: [1.16, 1.36, 1.56]
    .map((u) =>
      [
        [u, 0.1],
        [u + 0.1, 0.1],
        [u + 0.1, 0.16],
        [u, 0.16],
      ]
        .map(([at, z], i) => {
          const { x, y } = project(frame, { u: at, v: 1.76, z });
          return `${i ? "L" : "M"} ${x} ${y}`;
        })
        .join(" ")
        .concat(" Z"),
    )
    .join(" "),
  wheels: [1.24, 1.7].map((u) => wheel(frame, u)).join(" "),
});

function PoliceStation({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.lower} fill="watch-stone" />
        <Solid faces={g.band} fill="watch-cream" />
        <Solid faces={g.upper} fill="watch-brick" />
        <Openings all={g.low} fill="watch-glass" shade="left" />
        <Openings all={g.high} fill="watch-glass" shade="left" />
        <Openings all={g.side} fill="watch-glass" shade="right" />
        <PitchedParts part={g.roof} fill="watch-slate" end="watch-brick" />
        {g.chimneys.map((faces, i) => (
          <Solid key={i} faces={faces} fill="watch-brick" />
        ))}
        <Solid faces={g.porch} fill="watch-cream" />
        <Shape d={g.door} fill="watch-blue" shade="left" />
        <Shape points={g.pediment.back} fill="watch-slate" shade="left" />
        <Shape points={g.pediment.front} fill="watch-slate" shade="right" />
        <Shape points={g.pediment.end} fill="watch-cream" shade="left" />
        <Solid faces={g.step} fill="watch-stone" />
        <Solid faces={g.post} fill="watch-iron" />
        <Shape d={g.lamp} fill="watch-lamp" />
        <Fine>
          <Solid faces={g.cap} fill="watch-iron" />
          {g.legs.map((faces, i) => (
            <Solid key={i} faces={faces} fill="watch-timber" />
          ))}
          <Solid faces={g.board} fill="watch-timber" />
          <Line d={g.hooks} />
          <Line d={g.keys} className="watch-key" />
          <Solid faces={g.desk} fill="watch-timber" />
          <Shape points={g.book} fill="watch-cream" shade="top" />
          <Solid faces={g.body} fill="watch-cream" />
          <Shape d={g.checks} fill="watch-blue" shade="left" />
          <Solid faces={g.cabin} fill="watch-glass" top="watch-cream" />
          <Solid faces={g.light} fill="watch-lamp" />
          <Shape d={g.wheels} fill="watch-iron" />
        </Fine>
      </g>
    </>
  );
}

export const POLICE_STATION: ArtEntry = {
  Art: PoliceStation,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
