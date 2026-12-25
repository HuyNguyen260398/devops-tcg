import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  plotFrame,
  polysIn,
  ring,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  ENGINE,
  engine,
  EngineParts,
  ledge,
  Shadow,
  slate,
  SlateParts,
  strokes,
  track,
  TrackParts,
} from "./parts";

// Rollback Strategy: a turntable in front of its engine shed. An engine that
// is no good out on the line is turned about and sent back the way it came,
// while the one that ran before it waits with its bay door open.
const SHED: Block = { u: 0.12, v: 0.08, w: 1.76, d: 0.5, h: 0.66 };
const BAYS = [0.14, 0.68, 1.22];
const PIT = { u: 1, v: 1.26, z: 0 };
const RIM = 0.08;
// Each ring lies a little over the last, so the 3D city can tell them apart.
const LIFT = 0.015;
const DECK = { axis: "v", at: 1, z: RIM + 0.05 } as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.12, v: 0.08, w: 1.8, d: 0.66, h: 0 }).top,
  shed: box(frame, SHED),
  bays: BAYS.map((at) =>
    opening(
      frame,
      SHED,
      "left",
      { at, width: 0.4, bottom: 0, height: 0.34 },
      { arch: true },
    ),
  ),
  ledge: ledge(frame, SHED),
  roof: slate(frame, SHED, { rise: 0.36, axis: "u" }),
  vents: [0.44, 0.98, 1.52].map((u) =>
    box(frame, { u: u - 0.07, v: 0.26, z: 0.98, w: 0.14, d: 0.14, h: 0.2 }),
  ),
  wall: cylinder(frame, { ...PIT, r: 0.66, h: RIM }),
  pit: ring(frame, { ...PIT, z: RIM + LIFT, r: 0.57 }),
  rail: ring(frame, { ...PIT, z: RIM + LIFT * 2, r: 0.48 }),
  deck: box(frame, { u: 0.82, v: 0.66, z: RIM, w: 0.36, d: 1.2, h: 0.05 }),
  track: track(frame, DECK, 0.66, 1.86),
  engine: engine(frame, DECK, 1.26 - ENGINE / 2, { back: true }),
  // The long pole the deck is pushed round by.
  handle: strokes(frame, [
    [
      { u: 1.12, v: 1.8, z: RIM + 0.05 },
      { u: 1.12, v: 1.8, z: 0.34 },
      { u: 1.12, v: 1.98, z: 0.38 },
    ],
  ]),
  lamp: strokes(frame, [
    [
      { u: 1.86, v: 0.86, z: 0 },
      { u: 1.86, v: 0.86, z: 0.7 },
    ],
  ]),
  light: box(frame, { u: 1.81, v: 0.81, z: 0.7, w: 0.1, d: 0.1, h: 0.13 }),
});

function Turntable({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.shed} fill="railway-brick" />
        {g.bays.map((d, i) => (
          <Shape
            key={d}
            d={d}
            fill={i === 1 ? "railway-coal" : "railway-iron"}
            shade="left"
          />
        ))}
        <Solid faces={g.ledge} fill="railway-cream" />
        <SlateParts roof={g.roof} axis="u" />
        {g.vents.map((faces, i) => (
          <Solid key={i} faces={faces} fill="railway-cream" />
        ))}
        <g className="detail">
          <Line d={g.lamp} />
          <Solid faces={g.light} fill="railway-amber" />
        </g>
        <Shape d={g.wall.body} fill="railway-brick" shade="right" />
        <Shape d={g.wall.top} fill="railway-cream" shade="top" />
        <Shape d={g.pit} fill="railway-coal" shade="top" />
        <g className="detail">
          <Line d={g.rail} className="railway-pit" />
        </g>
        <Solid faces={g.deck} fill="railway-timber" />
        <TrackParts part={g.track} />
        <EngineParts part={g.engine} fill="railway-signal" />
        <g className="detail">
          <Line d={g.handle} className="railway-post" />
        </g>
      </g>
    </>
  );
}

export const TURNTABLE: ArtEntry = {
  Art: Turntable,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
