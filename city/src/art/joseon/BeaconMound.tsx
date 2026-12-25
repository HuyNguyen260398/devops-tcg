import type { WorldBuilding } from "@/lib/world";
import {
  ball,
  box,
  plotFrame,
  polysIn,
  project,
  ring,
  riseOf,
  stair,
  taper,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  courses,
  hall,
  HallParts,
  Shadow,
  strokes,
  tileRoof,
  TileRoofParts,
} from "./parts";

// Monitoring vs alerting: a beacon mound. The keeper's hut watches all day and
// writes everything down; a fire is lit only for something the next hill must
// act on, and one burning out of five says how bad it is.
const TERRACE: Block = { u: 0.12, v: 0.96, w: 1.76, d: 0.66, h: 0.4 };
const HUT: Block = { u: 0.3, v: 0.2, w: 0.8, d: 0.5, h: 0.62 };
const CHIMNEYS = [0.32, 0.66, 1.0, 1.34, 1.68] as const;
const LIT = 0;
const V = 1.3;

const geometry = (frame: Frame) => {
  const at = CHIMNEYS[LIT];
  const flame = (wide: number, tall: number) =>
    (
      [
        [-1, 0],
        [-0.9, 0.35],
        [-0.45, 0.6],
        [-0.3, 1],
        [0.15, 0.62],
        [0.5, 0.82],
        [0.95, 0.3],
        [1, 0],
      ] as const
    ).map(([x, z]) =>
      project(frame, {
        u: at + x * wide,
        v: V - x * wide,
        z: 1.12 + z * tall,
      }),
    );
  return {
    shadow: box(frame, { u: 0.12, v: 0.7, w: 1.84, d: 1.0, h: 0 }).top,
    hut: hall(frame, HUT, {
      bays: { left: 2, right: 1 },
      doors: [["left", 0]],
      plinth: 0.1,
    }),
    roof: tileRoof(frame, HUT, { rise: 0.36 }),
    terrace: box(frame, TERRACE),
    joints: [
      courses(frame, TERRACE, "left", 3),
      courses(frame, TERRACE, "right", 3),
    ],
    chimneys: CHIMNEYS.map((u) => ({
      body: taper(frame, { u, v: V, z: 0.4, r: 0.15, top: 0.1, h: 0.72 }),
      mouth: ring(frame, { u, v: V, z: 1.12, r: 0.1 }),
      // Where the fire is fed.
      hearth: [
        project(frame, { u: u - 0.03, v: V + 0.13, z: 0.42 }),
        project(frame, { u: u + 0.09, v: V + 0.13, z: 0.42 }),
        project(frame, { u: u + 0.09, v: V + 0.13, z: 0.6 }),
        project(frame, { u: u - 0.03, v: V + 0.13, z: 0.6 }),
      ],
    })),
    flames: [flame(0.1, 0.5), flame(0.05, 0.28)],
    smoke: [
      ball(frame, { u: at + 0.02, v: V - 0.06, z: 1.86, r: 0.09 }),
      ball(frame, { u: at + 0.1, v: V - 0.16, z: 2.02, r: 0.12 }),
    ],
    sky: [project(frame, { u: at + 0.1, v: V - 0.16, z: 2.2 })],
    steps: stair(frame, { u: 0.8, v: 1.62, w: 0.36, d: 0.2, h: 0.4 }, "right", {
      from: 0.2,
      to: 0,
      steps: 4,
    }),
    ramp: box(frame, { u: 0.8, v: 1.62, w: 0.36, d: 0.12, h: 0.22 }),
    foot: box(frame, { u: 0.8, v: 1.74, w: 0.36, d: 0.12, h: 0.1 }),
    logs: [
      box(frame, { u: 1.4, v: 1.72, w: 0.4, d: 0.08, h: 0.08 }),
      box(frame, { u: 1.4, v: 1.82, w: 0.4, d: 0.08, h: 0.08 }),
      box(frame, { u: 1.4, v: 1.77, z: 0.08, w: 0.4, d: 0.08, h: 0.08 }),
    ],
    // The day's watch, written up as a rising and falling line.
    notes: strokes(frame, [
      [
        { u: 1.42, v: 0.57, z: 0.2 },
        { u: 1.5, v: 0.57, z: 0.3 },
        { u: 1.58, v: 0.57, z: 0.22 },
        { u: 1.66, v: 0.57, z: 0.38 },
        { u: 1.74, v: 0.57, z: 0.3 },
      ],
    ]),
    board: box(frame, { u: 1.36, v: 0.52, w: 0.44, d: 0.05, h: 0.5 }),
  };
};

function BeaconMound({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <HallParts part={g.hut} />
        <TileRoofParts part={g.roof} />
        <Solid faces={g.board} fill="joseon-wood" />
        <Shape points={g.board.left} fill="joseon-paper" shade="left" />
        <Line d={g.notes} className="joseon-ink" />
        <Solid faces={g.terrace} fill="joseon-stone" />
        <g className="detail joseon-fine">
          {g.joints.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
        {g.smoke.map((d) => (
          <Shape key={d} d={d} fill="joseon-smoke" />
        ))}
        {g.chimneys.map(({ body, mouth, hearth }, i) => (
          <g key={body}>
            <Shape d={body} fill="joseon-granite" shade="left" />
            <Shape
              d={mouth}
              fill={i === LIT ? "joseon-fire" : "joseon-coal"}
              shade="top"
            />
            <Shape
              points={hearth}
              fill={i === LIT ? "joseon-fire" : "joseon-coal"}
            />
          </g>
        ))}
        <Shape points={g.flames[0]} fill="joseon-fire" />
        <Shape points={g.flames[1]} fill="joseon-gold" />
        <Solid faces={g.ramp} fill="joseon-granite" />
        <Solid faces={g.foot} fill="joseon-granite" />
        <g className="joseon-fine">
          {g.logs.map((faces, i) => (
            <Solid key={i} faces={faces} fill="joseon-wood" />
          ))}
        </g>
      </g>
    </>
  );
}

export const BEACON_MOUND: ArtEntry = {
  Art: BeaconMound,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
