import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  ledge,
  semaphore,
  Shadow,
  slate,
  SlateParts,
  strokes,
  track,
  TrackParts,
  wagon,
  WagonParts,
} from "./parts";

// Feature Flags: a signal bridge. Every arm was put up long before it was
// used, and each one moves on its own when somebody pulls its lever in the
// hut below. Nothing on the bridge has to be rebuilt to change a signal.
const LEGS: readonly Block[] = [
  { u: 0.14, v: 0.72, w: 0.16, d: 0.24, h: 1.02 },
  { u: 1.7, v: 0.72, w: 0.16, d: 0.24, h: 1.02 },
];
const DECK: Block = { u: 0.06, v: 0.66, z: 1.02, w: 1.88, d: 0.36, h: 0.1 };
const HUT: Block = { u: 1.42, v: 1.3, w: 0.5, d: 0.56, h: 0.42 };
const ARMS = [
  { u: 0.46, h: 0.62, clear: true, fill: "railway-green" },
  { u: 0.9, h: 0.76, clear: false, fill: "railway-signal" },
  { u: 1.34, h: 0.62, clear: true, fill: "railway-amber" },
  { u: 1.78, h: 0.76, clear: false, fill: "railway-signal" },
] as const;
const LINES = [
  { axis: "v", at: 0.64 },
  { axis: "v", at: 1.12 },
] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.14, v: 0.72, w: 1.76, d: 0.5, h: 0 }).top,
  tracks: LINES.map((line) => track(frame, line, 0.04, 1.96)),
  legs: LEGS.map((leg) => box(frame, leg)),
  feet: LEGS.map((leg) =>
    box(frame, {
      u: leg.u - 0.05,
      v: leg.v - 0.05,
      w: leg.w + 0.1,
      d: leg.d + 0.1,
      h: 0.1,
    }),
  ),
  // Crossed bracing on the legs' near sides.
  braces: strokes(
    frame,
    LEGS.flatMap(({ u, v, w, d }) =>
      [0.1, 0.4, 0.7].flatMap((z) => [
        [
          { u, v: v + d, z },
          { u: u + w, v: v + d, z: z + 0.3 },
        ],
        [
          { u: u + w, v: v + d, z },
          { u: u + w, v, z: z + 0.3 },
        ],
      ]),
    ),
  ),
  deck: box(frame, DECK),
  rail: strokes(frame, [
    [
      { u: 0.06, v: 1.02, z: 1.3 },
      { u: 1.94, v: 1.02, z: 1.3 },
      { u: 1.94, v: 0.66, z: 1.3 },
    ],
    ...[0.06, 0.68, 1.31, 1.94].map((u) => [
      { u, v: 1.02, z: 1.12 },
      { u, v: 1.02, z: 1.3 },
    ]),
  ]),
  arms: ARMS.map(({ u, h, clear }) =>
    semaphore(frame, { u, v: 0.84, z: 1.12 }, { h, clear }),
  ),
  wagon: wagon(frame, LINES[0], 1.3, 0.5),
  hut: box(frame, HUT),
  hutLedge: ledge(frame, HUT, { out: 0.03, h: 0.05 }),
  hutRoof: slate(frame, { ...HUT, h: 0.4 }, { rise: 0.24, axis: "v" }),
  // The levers, seen through the hut's open front.
  bay: opening(frame, HUT, "left", {
    at: 0.06,
    width: 0.38,
    bottom: 0.06,
    height: 0.28,
  }),
  levers: strokes(
    frame,
    [1.54, 1.62, 1.7, 1.78].map((u, i) => [
      { u, v: 1.86, z: 0.08 },
      { u: u + (i % 2 ? 0.04 : -0.03), v: 1.86, z: 0.3 },
    ]),
  ),
  pane: opening(frame, HUT, "right", {
    at: 0.16,
    width: 0.24,
    bottom: 0.14,
    height: 0.18,
  }),
});

function SignalBridge({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        {g.tracks.map((part, i) => (
          <TrackParts key={i} part={part} />
        ))}
        {g.legs.map((leg, i) => (
          <g key={i}>
            <Solid faces={g.feet[i]} fill="railway-brick" />
            <Solid faces={leg} fill="railway-iron" />
          </g>
        ))}
        <g className="detail">
          <Line d={g.braces} />
        </g>
        <Solid faces={g.deck} fill="railway-cream" top="railway-timber" />
        {g.arms.map(({ post, arm }, i) => (
          <g key={post}>
            <Line d={post} className="railway-post" />
            <Shape points={arm} fill={ARMS[i].fill} />
          </g>
        ))}
        <g className="detail">
          <Line d={g.rail} />
        </g>
        <WagonParts part={g.wagon} fill="railway-blue" />
        <Solid faces={g.hut} fill="railway-brick" />
        <Shape d={g.bay} fill="railway-cream" shade="left" />
        <g className="detail">
          <Line d={g.levers} className="railway-levers" />
          <Shape d={g.pane} fill="railway-glass" shade="right" />
        </g>
        <Solid faces={g.hutLedge} fill="railway-cream" />
        <SlateParts roof={g.hutRoof} axis="v" />
      </g>
    </>
  );
}

export const SIGNAL_BRIDGE: ArtEntry = {
  Art: SignalBridge,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
