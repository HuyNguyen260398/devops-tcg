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
  dial,
  ledge,
  Shadow,
  slate,
  SlateParts,
  strokes,
  track,
  TrackParts,
} from "./parts";

// Graceful Shutdown: a tram shed at the end of the day. The tram has its red
// board up and takes nobody new, but it stands outside until the riders it
// already has are off. The bay beside it has shut its doors for the night.
const BAYS: readonly Block[] = [
  { u: 0.14, v: 0.12, w: 0.84, d: 0.86, h: 0.78 },
  { u: 0.98, v: 0.12, w: 0.84, d: 0.86, h: 0.78 },
];
const LINES = [
  { axis: "v", at: 0.56 },
  { axis: "v", at: 1.4 },
] as const;
const TRAM: Block = { u: 0.4, v: 1.12, z: 0.1, w: 0.32, d: 0.74, h: 0.42 };
const DOOR = { at: 0.19, width: 0.46, bottom: 0, height: 0.42 };

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.14, v: 0.12, w: 1.76, d: 1.1, h: 0 }).top,
  bays: BAYS.map((bay) => ({
    walls: box(frame, bay),
    ledge: ledge(frame, bay),
    roof: slate(frame, bay, { rise: 0.42, axis: "v" }),
    door: opening(frame, bay, "left", DOOR, { arch: true }),
    light: dial(
      frame,
      { u: bay.u + bay.w / 2, v: bay.v + bay.d + 0.05, z: 1.0 },
      "left",
      0.09,
    ),
  })),
  leaves: strokes(frame, [
    [
      { u: 1.4, v: 0.98, z: 0 },
      { u: 1.4, v: 0.98, z: 0.52 },
    ],
    [
      { u: 1.17, v: 0.98, z: 0.22 },
      { u: 1.63, v: 0.98, z: 0.22 },
    ],
  ]),
  windows: [0.12, 0.52].map((at) =>
    opening(
      frame,
      BAYS[1],
      "right",
      { at, width: 0.2, bottom: 0.26, height: 0.24 },
      { arch: true },
    ),
  ),
  tracks: LINES.map((line) => track(frame, line, 0.98, 1.96)),
  truck: box(frame, { u: 0.45, v: 1.2, z: 0.03, w: 0.22, d: 0.58, h: 0.07 }),
  tram: box(frame, TRAM),
  waist: box(frame, { ...TRAM, h: 0.17 }),
  panes: [0.05, 0.22, 0.39, 0.56].map((at) =>
    opening(frame, TRAM, "right", {
      at,
      width: 0.13,
      bottom: 0.21,
      height: 0.16,
    }),
  ),
  nose: opening(frame, TRAM, "left", {
    at: 0.05,
    width: 0.22,
    bottom: 0.21,
    height: 0.16,
  }),
  top: box(frame, { u: 0.36, v: 1.08, z: 0.52, w: 0.4, d: 0.82, h: 0.05 }),
  board: box(frame, { u: 0.43, v: 1.84, z: 0.57, w: 0.26, d: 0.04, h: 0.12 }),
  pole: strokes(frame, [
    [
      { u: 0.56, v: 1.5, z: 0.57 },
      { u: 0.56, v: 1.2, z: 0.95 },
    ],
  ]),
  step: box(frame, { u: 0.78, v: 1.36, w: 0.2, d: 0.36, h: 0.06 }),
  stop: box(frame, { u: 1.2, v: 1.6, w: 0.4, d: 0.08, h: 0.24 }),
  lamp: strokes(frame, [
    [
      { u: 0.98, v: 1.84, z: 0 },
      { u: 0.98, v: 1.84, z: 0.62 },
    ],
  ]),
  sign: dial(frame, { u: 0.98, v: 1.84, z: 0.68 }, "left", 0.1),
});

function TramShed({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        {g.bays.map(({ walls, ledge: band, roof, door, light }, i) => (
          <g key={i}>
            <Solid faces={walls} fill="railway-brick" />
            <Solid faces={band} fill="railway-cream" />
            <SlateParts roof={roof} axis="v" />
            <Shape
              d={door}
              fill={i === 0 ? "railway-coal" : "railway-iron"}
              shade="left"
            />
            <Shape
              points={light}
              fill={i === 0 ? "railway-amber" : "railway-coal"}
            />
          </g>
        ))}
        {g.windows.map((d) => (
          <Shape key={d} d={d} fill="railway-glass" shade="right" />
        ))}
        <g className="detail">
          <Line d={g.leaves} />
        </g>
        {g.tracks.map((part, i) => (
          <TrackParts key={i} part={part} />
        ))}
        <Solid faces={g.truck} fill="railway-coal" />
        <Solid faces={g.tram} fill="railway-cream" />
        <Solid faces={g.waist} fill="railway-iron" />
        <Shape points={g.tram.top} fill="railway-cream" shade="top" />
        <g className="detail">
          {g.panes.map((d) => (
            <Shape key={d} d={d} fill="railway-amber" shade="right" />
          ))}
          <Shape d={g.nose} fill="railway-amber" shade="left" />
        </g>
        <Solid faces={g.top} fill="railway-iron" />
        <g className="detail">
          <Line d={g.pole} />
          <Solid faces={g.step} fill="railway-timber" />
          <Line d={g.lamp} />
          <Shape points={g.sign} fill="railway-signal" />
        </g>
        <Solid faces={g.board} fill="railway-signal" />
        <Solid faces={g.stop} fill="railway-signal" top="railway-cream" />
      </g>
    </>
  );
}

export const TRAM_SHED: ArtEntry = {
  Art: TramShed,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
