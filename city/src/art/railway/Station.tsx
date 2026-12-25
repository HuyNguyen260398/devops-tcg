import type { WorldBuilding } from "@/lib/world";
import {
  awning,
  box,
  hip,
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
  dial,
  engine,
  EngineParts,
  hands,
  ledge,
  Shadow,
  slate,
  SlateParts,
  strokes,
  track,
  TrackParts,
  wagon,
  WagonParts,
} from "./parts";

// Zero-Downtime Deployment: a station rebuilt a half at a time. One end is
// already new, the other is still under scaffolding with its rafters bare, and
// the train at the platform has not been kept waiting by either.
// The line runs along the plot's far side, clear of the tram shed next door.
const HALL: Block = { u: 0.14, v: 0.12, w: 0.68, d: 1.34, h: 0.72 };
const TOWER: Block = { u: 0.14, v: 1.4, w: 0.44, d: 0.44, h: 1.46 };
const PLATFORM: Block = { u: 0.86, v: 0.06, w: 0.44, d: 1.88, h: 0.1 };
const LINE = { axis: "v", at: 1.6 } as const;
const ARCHES = [0.08, 0.32, 0.56, 0.86, 1.1];
const RISE = 0.4;
// Where the new roof ends and the bare rafters begin.
const JOIN = 0.84;

const geometry = (frame: Frame) => {
  const eaves = HALL.h + 0.07;
  const front = HALL.u + HALL.w;
  const ridge = { u: HALL.u + HALL.w / 2, z: eaves + RISE };
  const slope = (v: number, t: number) => ({
    v,
    u: front + 0.05 + (ridge.u - front - 0.05) * t,
    z: eaves + RISE * t,
  });
  const poles = [0.92, 1.14, 1.36];
  const clock = { u: TOWER.u + TOWER.w / 2, v: TOWER.v + TOWER.d, z: 1.2 };
  const side = { u: TOWER.u + TOWER.w, v: TOWER.v + TOWER.d / 2, z: 1.2 };
  return {
    shadow: box(frame, { u: 0.12, v: 0.12, w: 1.3, d: 1.76, h: 0 }).top,
    hall: box(frame, HALL),
    arches: ARCHES.map((at) =>
      opening(
        frame,
        HALL,
        "right",
        { at, width: 0.15, bottom: 0.1, height: 0.3 },
        { arch: true },
      ),
    ),
    ledge: ledge(frame, HALL),
    roof: slate(frame, HALL, { rise: RISE, axis: "v" }),
    bare: [slope(JOIN, 0), slope(1.42, 0), slope(1.42, 1), slope(JOIN, 1)].map(
      (at) => project(frame, at),
    ),
    rafters: strokes(
      frame,
      [0.96, 1.08, 1.2, 1.32].map((v) => [slope(v, 0), slope(v, 1)]),
    ),
    tower: box(frame, TOWER),
    towerLedge: ledge(frame, TOWER),
    spire: hip(
      frame,
      { u: 0.09, v: 1.35, z: 1.53, w: 0.54, d: 0.54, h: 0 },
      0.42,
    ),
    clocks: [
      dial(frame, clock, "left", 0.15),
      dial(frame, side, "right", 0.15),
    ],
    hands: [
      hands(frame, clock, "left", 0.15),
      hands(frame, side, "right", 0.15),
    ],
    platform: box(frame, PLATFORM),
    canopy: awning(frame, HALL, "right", {
      at: 0,
      width: 0.76,
      up: 0.62,
      depth: 0.4,
      drop: 0.1,
    }),
    posts: strokes(
      frame,
      [0.16, 0.5, 0.84].map((v) => [
        { u: front + 0.38, v, z: 0.1 },
        { u: front + 0.38, v, z: 0.52 },
      ]),
    ),
    scaffold: strokes(frame, [
      ...poles.map((v) => [
        { u: front + 0.16, v, z: 0.1 },
        { u: front + 0.16, v, z: 1.02 },
      ]),
      ...[0.4, 0.78].map((z) => [
        { u: front + 0.16, v: poles[0] - 0.04, z },
        { u: front + 0.16, v: poles[2] + 0.04, z },
      ]),
    ]),
    track: track(frame, LINE, 0.04, 1.96),
    coach: wagon(frame, LINE, 0.28, 0.62),
    engine: engine(frame, LINE, 1.0),
  };
};

function Station({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.hall} fill="railway-brick" />
        {g.arches.map((d) => (
          <Shape key={d} d={d} fill="railway-glass" shade="right" />
        ))}
        <Solid faces={g.ledge} fill="railway-cream" />
        <SlateParts roof={g.roof} axis="v" />
        <Shape points={g.bare} fill="railway-timber" shade="right" />
        <g className="detail">
          <Line d={g.rafters} />
        </g>
        <Solid faces={g.tower} fill="railway-brick" />
        <Solid faces={g.towerLedge} fill="railway-cream" />
        {g.spire.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="railway-slate"
            shade={i === 3 ? "right" : i === 2 ? "left" : "top"}
          />
        ))}
        {g.clocks.map((points, i) => (
          <Shape key={i} points={points} fill="railway-cream" />
        ))}
        <g className="detail">
          {g.hands.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
        <Solid faces={g.platform} fill="railway-brick" top="railway-cream" />
        <g className="detail">
          <Line d={g.posts} />
        </g>
        <Shape points={g.canopy} fill="railway-iron" shade="right" />
        <g className="detail">
          <Line d={g.scaffold} className="railway-scaffold" />
        </g>
        <TrackParts part={g.track} />
        <WagonParts part={g.coach} fill="railway-amber" />
        <EngineParts part={g.engine} fill="railway-iron" />
      </g>
    </>
  );
}

export const STATION: ArtEntry = {
  Art: Station,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
