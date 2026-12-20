import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  box,
  gable,
  hull,
  plotFrame,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { Token } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// Kubernetes ReplicaSet: a boatyard that keeps N boats afloat. Three
// identical hulls stand on cradles on the slipway, one still half-painted
// because it is the replacement being brought up to match the others, with
// an open timber shed behind them.
const slip: Block = { u: 0, v: 0.1, w: 2, d: 1.8, h: 0.08 };
const CRADLE_Z = slip.h;
const KEEL_Z = CRADLE_Z + 0.12;
const LANES = [0.2, 0.75, 1.3] as const;
const shedRoof: Block = { u: 0.02, v: 0.15, z: 0.95, w: 0.4, d: 1.7, h: 0 };
const POSTS = [0.2, 1.75] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...slip, h: 0 }).top,
  slip: box(frame, slip),
  posts: POSTS.map((v) =>
    box(frame, { u: 0.36, v, z: slip.h, w: 0.05, d: 0.05, h: 0.87 }),
  ),
  roof: gable(frame, shedRoof, { rise: 0.3, axis: "v" }),
  boats: LANES.map((v) => ({
    cradles: [0.7, 1.2].map((u) =>
      box(frame, { u, v: v + 0.08, z: CRADLE_Z, w: 0.1, d: 0.22, h: 0.12 }),
    ),
    hull: hull(frame, {
      u: 0.5,
      v,
      z: KEEL_Z,
      length: 1.05,
      beam: 0.38,
      freeboard: 0.3,
      sheer: 0.16,
    }),
  })),
});

// The last boat in the row is the one still being painted to match.
const HULL_FILLS: readonly Token[] = [
  "harbour-trim",
  "harbour-trim",
  "harbour-wood",
];

function Boatyard({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <polygon className="building-shadow" points={pointsAttr(g.shadow)} />
      <g className="building-body">
        <Solid faces={g.slip} fill="harbour-stone" />
        <Shape points={g.roof.back} fill="harbour-wood" shade="top" />
        {g.posts.map((post) => (
          <Solid key={post.top.join()} faces={post} fill="harbour-wood" />
        ))}
        <Shape points={g.roof.front} fill="harbour-wood" shade="right" />
        <Shape points={g.roof.end} fill="harbour-wood" shade="left" />
        {g.boats.map(({ cradles, hull: boat }, i) => (
          <g key={boat.side}>
            <g className="detail">
              {cradles.map((cradle) => (
                <Solid
                  key={cradle.top.join()}
                  faces={cradle}
                  fill="harbour-wood"
                />
              ))}
            </g>
            <Shape d={boat.side} fill={HULL_FILLS[i]} shade="left" />
            <Shape points={boat.deck} fill="harbour-wood" shade="top" />
          </g>
        ))}
      </g>
    </>
  );
}

export const BOATYARD: ArtEntry = {
  Art: Boatyard,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const g = geometry(frame);
    return riseOf(frame, [g.roof.front, g.roof.back, g.roof.end]);
  },
};
