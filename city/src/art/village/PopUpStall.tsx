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

// AWS Lambda: a pop-up market stall on the village square. A light timber
// frame and a canvas canopy go up when there are customers and come down
// when there are none: compute that exists only while a request is served.
// A counter with tea baskets faces the square; a shelf stands at the back.
const DECK: Block = { u: 0.25, v: 0.35, w: 1.5, d: 1.3, h: 0.06 };
const SHELF: Block = { u: 0.32, v: 0.42, z: 0.06, w: 1.36, d: 0.22, h: 0.5 };
const COUNTER: Block = { u: 0.36, v: 1.18, z: 0.06, w: 1.28, d: 0.3, h: 0.3 };
const POST_H = 1.0;
const BACK_POSTS = [
  { u: 0.3, v: 0.38 },
  { u: 1.64, v: 0.38 },
] as const;
const FRONT_POSTS = [
  { u: 0.3, v: 1.56 },
  { u: 1.64, v: 1.56 },
] as const;
const CANOPY: Block = {
  u: 0.18,
  v: 0.28,
  z: DECK.h + POST_H,
  w: 1.64,
  d: 1.5,
  h: 0,
};
const CANOPY_RISE = 0.3;
const BASKETS = [0.62, 1.0, 1.38] as const;
const STRIPES = [0.58, 0.88, 1.18, 1.48] as const;

const post = (frame: Frame, { u, v }: { u: number; v: number }) =>
  box(frame, { u, v, z: DECK.h, w: 0.06, d: 0.06, h: POST_H });

const geometry = (frame: Frame) => {
  const ridgeZ = CANOPY.z! + CANOPY_RISE;
  const ridgeU = CANOPY.u + CANOPY.w / 2;
  const eaveU = CANOPY.u + CANOPY.w;
  return {
    shadow: box(frame, { ...DECK, h: 0 }).top,
    deck: box(frame, DECK),
    shelf: box(frame, SHELF),
    backPosts: BACK_POSTS.map((p) => post(frame, p)),
    counter: box(frame, COUNTER),
    baskets: BASKETS.map((u) =>
      cylinder(frame, {
        u,
        v: COUNTER.v + COUNTER.d / 2,
        z: COUNTER.z! + COUNTER.h,
        r: 0.1,
        h: 0.08,
      }),
    ),
    frontPosts: FRONT_POSTS.map((p) => post(frame, p)),
    canopy: gable(frame, CANOPY, { rise: CANOPY_RISE, axis: "v" }),
    // Stripes run down the front slope, ridge to eave.
    stripes: STRIPES.map((v) => {
      const a = project(frame, { u: ridgeU, v, z: ridgeZ });
      const b = project(frame, { u: eaveU, v, z: CANOPY.z! });
      return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
    }),
  };
};

function PopUpStall({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <polygon className="building-shadow" points={pointsAttr(g.shadow)} />
      <g className="building-body">
        <Solid faces={g.deck} fill="village-timber" />
        <Solid faces={g.shelf} fill="village-timber" />
        {g.backPosts.map((faces, i) => (
          <Solid key={i} faces={faces} fill="village-timber" />
        ))}
        <Solid faces={g.counter} fill="village-timber" />
        <g className="detail">
          {g.baskets.map(({ body, top }) => (
            <g key={body}>
              <Shape d={body} fill="village-earth" shade="right" />
              <Shape d={top} fill="village-tea" shade="top" />
            </g>
          ))}
        </g>
        {g.frontPosts.map((faces, i) => (
          <Solid key={i} faces={faces} fill="village-timber" />
        ))}
        <Shape points={g.canopy.back} fill="village-canvas" shade="top" />
        <Shape points={g.canopy.front} fill="village-canvas" shade="right" />
        <Shape points={g.canopy.end} fill="village-canvas" shade="left" />
        <g className="detail">
          {g.stripes.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
      </g>
    </>
  );
}

export const POP_UP_STALL: ArtEntry = {
  Art: PopUpStall,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const { canopy } = geometry(frame);
    return riseOf(frame, [canopy.back, canopy.front, canopy.end]);
  },
};
