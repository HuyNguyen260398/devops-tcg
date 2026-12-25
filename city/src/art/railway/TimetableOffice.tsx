import type { WorldBuilding } from "@/lib/world";
import {
  box,
  hip,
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
  hands,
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

// GitOps: the timetable office. The big board on its front is the only word
// on what should stand in the yard, and the yard is kept to match it: blue,
// green, red on the board, and blue, green, red on the line below.
const HOUSE: Block = { u: 0.16, v: 0.14, w: 1.3, d: 0.84, h: 0.94 };
const TURRET: Block = { u: 0.63, v: 0.38, z: 1.3, w: 0.36, d: 0.36, h: 0.36 };
const BOARD: Block = { u: 0.24, v: 0.98, z: 0.3, w: 0.9, d: 0.05, h: 0.6 };
const LINE = { axis: "u", at: 1.58 } as const;
const ORDER = ["railway-blue", "railway-green", "railway-signal"] as const;

const geometry = (frame: Frame) => {
  const clock = { u: 0.81, v: 0.74, z: 1.48 };
  const side = { u: 0.99, v: 0.56, z: 1.48 };
  return {
    shadow: box(frame, { u: 0.16, v: 0.14, w: 1.5, d: 1.0, h: 0 }).top,
    house: box(frame, HOUSE),
    ledge: ledge(frame, HOUSE),
    roof: slate(frame, HOUSE, { rise: 0.44, axis: "u" }),
    turret: box(frame, TURRET),
    cap: hip(
      frame,
      { u: 0.57, v: 0.32, z: 1.66, w: 0.48, d: 0.48, h: 0 },
      0.32,
    ),
    clocks: [
      dial(frame, clock, "left", 0.13),
      dial(frame, side, "right", 0.13),
    ],
    hands: [
      hands(frame, clock, "left", 0.13),
      hands(frame, side, "right", 0.13),
    ],
    door: opening(
      frame,
      HOUSE,
      "right",
      { at: 0.46, width: 0.24, bottom: 0, height: 0.42 },
      { arch: true },
    ),
    window: opening(
      frame,
      HOUSE,
      "right",
      { at: 0.12, width: 0.2, bottom: 0.3, height: 0.28 },
      { arch: true },
    ),
    board: box(frame, BOARD),
    slots: ORDER.map((_, i) =>
      opening(frame, BOARD, "left", {
        at: 0.08 + i * 0.27,
        width: 0.2,
        bottom: 0.1,
        height: 0.2,
      }),
    ),
    rows: strokes(
      frame,
      [0.68, 0.78].map((z) => [
        { u: 0.34, v: 1.03, z },
        { u: 1.04, v: 1.03, z },
      ]),
    ),
    signal: semaphore(frame, { u: 1.8, v: 0.9, z: 0 }, { h: 1.1, clear: true }),
    fence: strokes(frame, [
      [
        { u: 0.1, v: 1.3, z: 0.14 },
        { u: 1.5, v: 1.3, z: 0.14 },
      ],
      ...[0.1, 0.38, 0.66, 0.94, 1.22, 1.5].map((u) => [
        { u, v: 1.3, z: 0 },
        { u, v: 1.3, z: 0.18 },
      ]),
    ]),
    track: track(frame, LINE, 0.04, 1.96),
    wagons: ORDER.map((_, i) => wagon(frame, LINE, 0.22 + i * 0.54, 0.46)),
  };
};

function TimetableOffice({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.house} fill="railway-brick" />
        <Shape d={g.window} fill="railway-glass" shade="right" />
        <Shape d={g.door} fill="railway-iron" shade="right" />
        <Solid faces={g.ledge} fill="railway-cream" />
        <SlateParts roof={g.roof} axis="u" />
        <Solid faces={g.turret} fill="railway-cream" />
        {g.cap.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="railway-iron"
            shade={i === 3 ? "right" : i === 2 ? "left" : "top"}
          />
        ))}
        {g.clocks.map((points, i) => (
          <Shape key={i} points={points} fill="railway-amber" />
        ))}
        <g className="detail">
          {g.hands.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
        <Solid faces={g.board} fill="railway-coal" />
        <Shape points={g.board.left} fill="railway-cream" shade="left" />
        {g.slots.map((d, i) => (
          <Shape key={d} d={d} fill={ORDER[i]} shade="left" />
        ))}
        <g className="detail">
          <Line d={g.rows} />
          <Line d={g.fence} />
        </g>
        <Line d={g.signal.post} className="railway-post" />
        <Shape points={g.signal.arm} fill="railway-green" />
        <TrackParts part={g.track} />
        {g.wagons.map((part, i) => (
          <WagonParts key={i} part={part} fill={ORDER[i]} />
        ))}
      </g>
    </>
  );
}

export const TIMETABLE_OFFICE: ArtEntry = {
  Art: TimetableOffice,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
