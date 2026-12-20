import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { chalet, ChaletParts, Shadow } from "./parts";

// Disaster Recovery: the mountain rescue station. Its red doors open when the
// whole slope has come down, not for one lost hat. A sled stands packed by the
// door, and the crew drills with it: a rescue nobody has practised is a hope.
const HALL: Block = { u: 0.2, v: 0.35, w: 1.45, d: 0.95, h: 0.78 };
const MAST = { u: 1.82, v: 0.3, h: 1.9 } as const;

const geometry = (frame: Frame) => {
  const flag = (du: number, z: number) =>
    project(frame, { u: MAST.u - du, v: MAST.v + 0.03, z });
  return {
    shadow: box(frame, { u: 0.2, v: 0.35, w: 1.6, d: 1.15, h: 0 }).top,
    mast: box(frame, { u: MAST.u, v: MAST.v, w: 0.06, d: 0.06, h: MAST.h }),
    beacon: box(frame, {
      u: MAST.u - 0.04,
      v: MAST.v - 0.04,
      z: MAST.h,
      w: 0.14,
      d: 0.14,
      h: 0.14,
    }),
    flag: [flag(0, 1.85), flag(0, 1.5), flag(0.5, 1.68)],
    hall: chalet(frame, HALL, { rise: 0.45, axis: "u", weights: 4 }),
    doors: [0.14, 0.56].map((at) =>
      opening(frame, HALL, "left", {
        at,
        width: 0.36,
        bottom: 0,
        height: 0.56,
      }),
    ),
    braces: [0.14, 0.56].map((at) =>
      opening(frame, HALL, "left", {
        at: at + 0.05,
        width: 0.26,
        bottom: 0.3,
        height: 0.16,
      }),
    ),
    office: opening(frame, HALL, "left", {
      at: 1.06,
      width: 0.26,
      bottom: 0.3,
      height: 0.26,
    }),
    side: opening(frame, HALL, "right", {
      at: 0.32,
      width: 0.3,
      bottom: 0.32,
      height: 0.26,
    }),
    runners: [1.5, 1.74].map((v) =>
      box(frame, { u: 0.45, v, w: 0.85, d: 0.05, h: 0.06 }),
    ),
    sled: box(frame, { u: 0.5, v: 1.48, z: 0.08, w: 0.7, d: 0.32, h: 0.05 }),
    pack: box(frame, { u: 0.58, v: 1.52, z: 0.13, w: 0.46, d: 0.24, h: 0.16 }),
  };
};

function RescueStation({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.mast} fill="alpine-timber" />
        <Shape points={g.flag} fill="alpine-red" />
        <Solid faces={g.beacon} fill="alpine-lamp" />
        <ChaletParts part={g.hall} axis="u">
          <Shape d={g.side} fill="alpine-lamp" shade="right" />
        </ChaletParts>
        {g.doors.map((d) => (
          <Shape key={d} d={d} fill="alpine-red" shade="left" />
        ))}
        <Shape d={g.office} fill="alpine-lamp" shade="left" />
        <g className="detail">
          {g.braces.map((d) => (
            <Shape key={d} d={d} fill="alpine-snow" shade="left" />
          ))}
          {g.runners.map((faces, i) => (
            <Solid key={i} faces={faces} fill="alpine-timber" />
          ))}
        </g>
        <Solid faces={g.sled} fill="alpine-larch" />
        <Solid faces={g.pack} fill="alpine-red" />
      </g>
    </>
  );
}

export const RESCUE_STATION: ArtEntry = {
  Art: RescueStation,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
