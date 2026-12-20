import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  parapet,
  plotFrame,
  riseOf,
  stair,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// Kubernetes Cluster: the harbour master's house, the tallest building on
// the bay. Two whitewashed cubes, the upper one stepped back, an outside
// stair to the roof terrace, blue door and shutters, and a flag on the
// roof, looking out over everything the harbour runs.
const lower: Block = { u: 0.15, v: 0.55, w: 1.7, d: 1.25, h: 1.1 };
const upper: Block = { u: 0.3, v: 0.65, z: 1.1, w: 0.95, d: 0.75, h: 0.85 };

const geometry = (frame: Frame) => {
  const pole = {
    foot: box(frame, { u: 1.05, v: 0.8, z: 2.1, w: 0, d: 0, h: 0 }).top[0],
    head: box(frame, { u: 1.05, v: 0.8, z: 3.0, w: 0, d: 0, h: 0 }).top[0],
  };
  const flag = [
    pole.head,
    { x: pole.head.x + 20, y: pole.head.y + 6 },
    { x: pole.head.x, y: pole.head.y + 12 },
  ];

  return {
    shadow: box(frame, { ...lower, h: 0 }).top,
    lower: box(frame, lower),
    lowerRim: parapet(frame, lower),
    upper: box(frame, upper),
    upperRim: parapet(frame, upper),
    door: opening(
      frame,
      lower,
      "left",
      { at: 0.15, width: 0.32, bottom: 0, height: 0.7 },
      { arch: true },
    ),
    windows: [
      opening(frame, lower, "right", {
        at: 0.2,
        width: 0.25,
        bottom: 0.45,
        height: 0.35,
      }),
      opening(frame, lower, "right", {
        at: 0.75,
        width: 0.25,
        bottom: 0.45,
        height: 0.35,
      }),
      opening(frame, upper, "left", {
        at: 0.35,
        width: 0.3,
        bottom: 0.3,
        height: 0.35,
      }),
    ],
    stair: stair(frame, lower, "left", { from: 1.6, to: 0.75, steps: 6 }),
    pole,
    flag,
  };
};

function HarbourMasterHouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <polygon className="building-shadow" points={pointsAttr(g.shadow)} />
      <g className="building-body">
        <Solid faces={g.lower} fill="harbour-wall" />
        <Solid faces={g.lowerRim} fill="harbour-wall" />
        <Shape points={g.lowerRim.floor} fill="harbour-stone" />
        <Shape points={g.stair.side} fill="harbour-stone" shade="left" />
        <Shape d={g.door} fill="harbour-trim" />
        <Solid faces={g.upper} fill="harbour-wall" />
        <Solid faces={g.upperRim} fill="harbour-wall" />
        <Shape points={g.upperRim.floor} fill="harbour-stone" />
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="harbour-trim" />
          ))}
        </g>
        <Line
          d={`M ${g.pole.foot.x} ${g.pole.foot.y} L ${g.pole.head.x} ${g.pole.head.y}`}
        />
        <Shape points={g.flag} fill="harbour-trim" />
      </g>
    </>
  );
}

export const HARBOUR_MASTER_HOUSE: ArtEntry = {
  Art: HarbourMasterHouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const g = geometry(frame);
    return riseOf(frame, [g.upperRim.top, g.flag]);
  },
};
