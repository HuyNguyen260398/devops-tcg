import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  gable,
  plotFrame,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// Lambda Throttle: the queue gate in front of the market. A plain timber
// gateway under a small tiled roof, with a roped lane leading up to it:
// only so many people pass at once, and the rest wait their turn in line
// (or are turned away when the lane is full). A working gate, not a
// memorial arch.
const PATH: Block = { u: 0.62, v: 0.1, w: 0.76, d: 1.82, h: 0 };
const SILL: Block = { u: 0.3, v: 0.84, w: 1.4, d: 0.22, h: 0.04 };
const POST_H = 1.0;
const POSTS = [0.36, 1.52] as const;
const BEAM: Block = { u: 0.24, v: 0.87, z: POST_H, w: 1.52, d: 0.16, h: 0.12 };
const ROOF: Block = {
  u: 0.16,
  v: 0.77,
  z: BEAM.z! + BEAM.h,
  w: 1.68,
  d: 0.36,
  h: 0,
};
const PLAQUE: Block = { u: 0.74, v: 1.03, z: 0.78, w: 0.52, d: 0.02, h: 0.18 };
// The roped lane: stanchions either side of the path, in front of the gate.
const LANE_U = [0.52, 1.48] as const;
const LANE_V = [1.25, 1.58, 1.9] as const;
const STANCHION_H = 0.32;

const geometry = (frame: Frame) => {
  const stanchions = LANE_U.map((u) =>
    LANE_V.map((v) => cylinder(frame, { u, v, z: 0, r: 0.04, h: STANCHION_H })),
  );
  // A rope sags between each pair of stanchion tops along the lane.
  const ropes = LANE_U.flatMap((u) =>
    LANE_V.slice(1).map((v, i) => {
      const z = STANCHION_H - 0.04;
      const a = project(frame, { u, v: LANE_V[i], z });
      const b = project(frame, { u, v, z });
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 + 4;
      return `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
    }),
  );

  return {
    shadow: box(frame, { ...SILL, h: 0 }).top,
    path: box(frame, PATH).top,
    sill: box(frame, SILL),
    posts: POSTS.map((u) =>
      box(frame, {
        u,
        v: 0.9,
        z: SILL.h,
        w: 0.12,
        d: 0.12,
        h: POST_H - SILL.h,
      }),
    ),
    beam: box(frame, BEAM),
    roof: gable(frame, ROOF, { rise: 0.22, axis: "u" }),
    plaque: box(frame, PLAQUE),
    stanchions,
    ropes,
  };
};

function QueueGate({ building }: ArtProps) {
  const g = geometry(plotFrame(building));
  const [back, front] = g.stanchions;

  return (
    <>
      <polygon className="building-shadow" points={pointsAttr(g.shadow)} />
      <Shape points={g.path} fill="village-stone" shade="top" />
      <g className="building-body">
        <Solid faces={g.sill} fill="village-stone" />
        {g.posts.map((faces, i) => (
          <Solid key={i} faces={faces} fill="village-timber" />
        ))}
        <Solid faces={g.beam} fill="village-timber" />
        <Shape points={g.roof.back} fill="village-roof" shade="top" />
        <Shape points={g.roof.front} fill="village-roof" shade="left" />
        <Shape points={g.roof.end} fill="village-roof" shade="right" />
        <Solid faces={g.plaque} fill="village-canvas" />
        <g className="detail">
          {[...back, ...front].map(({ body, top }) => (
            <g key={body}>
              <Shape d={body} fill="village-timber" shade="right" />
              <Shape d={top} fill="village-timber" shade="top" />
            </g>
          ))}
          {g.ropes.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
      </g>
    </>
  );
}

export const QUEUE_GATE: ArtEntry = {
  Art: QueueGate,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const { roof } = geometry(frame);
    return riseOf(frame, [roof.back, roof.front, roof.end]);
  },
};
