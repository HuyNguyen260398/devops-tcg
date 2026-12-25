import type { WorldBuilding } from "@/lib/world";
import {
  box,
  hip,
  opening,
  plotFrame,
  polysIn,
  riseOf,
  stair,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  ledge,
  semaphore,
  Shadow,
  strokes,
  track,
  TrackParts,
  wagon,
  WagonParts,
} from "./parts";

// Deployment Strategies: a signal box over two lines. Most of the traffic
// still runs on the old one; the signaller has set the points and let a first
// wagon over to the new one, and will send the rest however they choose.
const BASE: Block = { u: 0.2, v: 0.16, w: 0.92, d: 0.66, h: 0.72 };
const CABIN: Block = { u: 0.13, v: 0.1, z: 0.79, w: 1.06, d: 0.78, h: 0.44 };
const OLD_LINE = { axis: "u", at: 1.2 } as const;
const NEW_LINE = { axis: "u", at: 1.68 } as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.2, v: 0.16, w: 1.2, d: 0.9, h: 0 }).top,
  base: box(frame, BASE),
  door: opening(
    frame,
    BASE,
    "left",
    { at: 0.12, width: 0.2, bottom: 0, height: 0.36 },
    { arch: true },
  ),
  lights: [0.46, 0.68].map((at) =>
    opening(
      frame,
      BASE,
      "left",
      { at, width: 0.14, bottom: 0.2, height: 0.2 },
      { arch: true },
    ),
  ),
  band: ledge(frame, BASE, { out: 0.07 }),
  stair: stair(frame, BASE, "right", { from: 0.6, to: 0.06, steps: 6 }),
  cabin: box(frame, CABIN),
  panes: [
    ...[0.06, 0.3, 0.54, 0.78].map((at) =>
      opening(frame, CABIN, "left", {
        at,
        width: 0.2,
        bottom: 0.13,
        height: 0.25,
      }),
    ),
    ...[0.08, 0.3, 0.52].map((at) =>
      opening(frame, CABIN, "right", {
        at,
        width: 0.18,
        bottom: 0.13,
        height: 0.25,
      }),
    ),
  ],
  roof: hip(frame, { u: 0.05, v: 0.02, z: 1.23, w: 1.22, d: 0.94, h: 0 }, 0.42),
  finial: strokes(frame, [
    [
      { u: 0.66, v: 0.49, z: 1.65 },
      { u: 0.66, v: 0.49, z: 1.8 },
    ],
  ]),
  signals: [
    semaphore(frame, { u: 1.6, v: 0.46, z: 0 }, { h: 1.0, clear: false }),
    semaphore(frame, { u: 1.9, v: 0.46, z: 0 }, { h: 1.3, clear: true }),
  ],
  lines: [
    track(frame, OLD_LINE, 0.04, 1.96),
    track(frame, NEW_LINE, 0.04, 1.96),
  ],
  // The points: both rails cross from the old line to the new.
  points: strokes(
    frame,
    [-0.08, 0.08].map((across) => [
      { u: 0.98, v: OLD_LINE.at + across, z: 0 },
      { u: 1.2, v: OLD_LINE.at + across + 0.08, z: 0 },
      { u: 1.44, v: NEW_LINE.at + across - 0.08, z: 0 },
      { u: 1.66, v: NEW_LINE.at + across, z: 0 },
    ]),
  ),
  old: [0.1, 0.52].map((from) => wagon(frame, OLD_LINE, from, 0.36)),
  next: wagon(frame, NEW_LINE, 1.5, 0.36),
});

function SignalBox({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.base} fill="railway-brick" />
        <Shape points={g.stair.side} fill="railway-timber" shade="right" />
        <Shape d={g.door} fill="railway-iron" shade="left" />
        <g className="detail">
          {g.stair.treads.map((d) => (
            <Line key={d} d={d} />
          ))}
          {g.lights.map((d) => (
            <Shape key={d} d={d} fill="railway-glass" shade="left" />
          ))}
        </g>
        <Solid faces={g.band} fill="railway-cream" />
        <Solid faces={g.cabin} fill="railway-iron" />
        {g.panes.map((d, i) => (
          <Shape
            key={d}
            d={d}
            fill="railway-glass"
            shade={i < 4 ? "left" : "right"}
          />
        ))}
        {g.roof.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="railway-slate"
            shade={i === 3 ? "right" : i === 2 ? "left" : "top"}
          />
        ))}
        <g className="detail">
          <Line d={g.finial} />
        </g>
        {g.signals.map(({ post, arm }, i) => (
          <g key={post}>
            <Line d={post} className="railway-post" />
            <Shape
              points={arm}
              fill={i === 0 ? "railway-signal" : "railway-green"}
            />
          </g>
        ))}
        {g.lines.map((part, i) => (
          <TrackParts key={i} part={part} />
        ))}
        <Line d={g.points} />
        {g.old.map((part, i) => (
          <WagonParts key={i} part={part} fill="railway-blue" />
        ))}
        <WagonParts part={g.next} fill="railway-green" />
      </g>
    </>
  );
}

export const SIGNAL_BOX: ArtEntry = {
  Art: SignalBox,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame))) + 6;
  },
};
