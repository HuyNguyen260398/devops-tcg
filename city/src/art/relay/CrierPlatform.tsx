import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  hip,
  plotFrame,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { Shadow } from "./parts";

// UDP: the town crier's platform. A raised adobe dais at the crossroads
// under a cloth canopy, with a drum to call the street: the crier calls
// the news once to whoever is in earshot and moves on, never waiting to
// hear that anyone caught it.
const DAIS: Block = { u: 0.35, v: 0.3, w: 1.3, d: 1.2, h: 0.4 };
const POST_H = 0.85;
const CANOPY: Block = {
  u: 0.4,
  v: 0.35,
  z: DAIS.h + POST_H,
  w: 1.2,
  d: 1.1,
  h: 0.04,
};
const BACK = [
  { u: 0.45, v: 0.4 },
  { u: 1.5, v: 0.4 },
] as const;
const FRONT = [
  { u: 0.45, v: 1.35 },
  { u: 1.5, v: 1.35 },
] as const;

const geometry = (frame: Frame) => {
  const post = ({ u, v }: { u: number; v: number }) =>
    box(frame, { u, v, z: DAIS.h, w: 0.05, d: 0.05, h: POST_H });
  return {
    shadow: box(frame, { ...DAIS, h: 0 }).top,
    dais: box(frame, DAIS),
    steps: [
      box(frame, { u: 0.8, v: DAIS.v + DAIS.d, w: 0.42, d: 0.16, h: 0.27 }),
      box(frame, {
        u: 0.8,
        v: DAIS.v + DAIS.d + 0.16,
        w: 0.42,
        d: 0.16,
        h: 0.13,
      }),
    ],
    back: BACK.map(post),
    drum: cylinder(frame, { u: 1.0, v: 0.9, z: DAIS.h, r: 0.14, h: 0.22 }),
    front: FRONT.map(post),
    slab: box(frame, CANOPY),
    roof: hip(frame, CANOPY, 0.3),
  };
};

function CrierPlatform({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.dais} fill="relay-adobe" />
        {g.steps.map((faces, i) => (
          <Solid key={i} faces={faces} fill="relay-clay" />
        ))}
        {g.back.map((faces, i) => (
          <Solid key={i} faces={faces} fill="relay-timber" />
        ))}
        <g className="detail">
          <Shape d={g.drum.body} fill="relay-cloth" shade="right" />
          <Shape d={g.drum.top} fill="relay-road" shade="top" />
        </g>
        {g.front.map((faces, i) => (
          <Solid key={i} faces={faces} fill="relay-timber" />
        ))}
        <Solid faces={g.slab} fill="relay-cloth" />
        {g.roof.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="relay-cloth"
            shade={i === 3 ? "right" : i === 2 ? "left" : "top"}
          />
        ))}
      </g>
    </>
  );
}

export const CRIER_PLATFORM: ArtEntry = {
  Art: CrierPlatform,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, geometry(frame).roof);
  },
};
