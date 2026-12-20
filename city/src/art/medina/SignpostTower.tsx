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
  type Poly,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  gate,
  GateParts,
  merlons,
  Merlons,
  Shadow,
} from "./parts";

// AWS Route Table: the signpost tower at the crossroads. A square tower
// stands where the lanes meet, with a post on its roof carrying painted
// arrows: each names a destination and points the way to the gate or
// passage that leads there.
const TOWER: Block = { u: 0.62, v: 0.62, w: 0.76, d: 0.76, h: 1.6 };
const POST = { u: 0.98, v: 0.98 } as const;
const POST_TOP = TOWER.h + 0.75;

// One arrow board on the post: `dir` is the way it points along u or v.
const arrow = (frame: Frame, axis: "u" | "v", dir: 1 | -1, z: number): Poly => {
  const p = (along: number, up: number) =>
    project(
      frame,
      axis === "u"
        ? { u: POST.u + 0.02 + dir * along, v: POST.v + 0.02, z: z - up }
        : { u: POST.u + 0.02, v: POST.v + 0.02 + dir * along, z: z - up },
    );
  return [p(0.05, 0), p(0.52, 0), p(0.64, 0.09), p(0.52, 0.18), p(0.05, 0.18)];
};

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...TOWER, h: 0 }).top,
  tower: flatBlock(frame, TOWER),
  crown: merlons(frame, TOWER, 0.24),
  door: gate(frame, TOWER, "left", { at: 0.2, width: 0.36, height: 0.5 }),
  windows: [0.65, 1.1].map((bottom) =>
    opening(frame, TOWER, "right", {
      at: 0.3,
      width: 0.14,
      bottom,
      height: 0.22,
    }),
  ),
  post: box(frame, { ...POST, z: TOWER.h, w: 0.04, d: 0.04, h: 0.75 }),
  arrows: [
    arrow(frame, "u", 1, POST_TOP - 0.05),
    arrow(frame, "v", 1, POST_TOP - 0.28),
    arrow(frame, "u", -1, POST_TOP - 0.5),
  ],
});

const ARROW_FILLS = ["medina-zellige", "medina-blue", "medina-brass"] as const;

function SignpostTower({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.tower} />
        <Merlons parts={g.crown} />
        <GateParts part={g.door} />
        <Solid faces={g.post} fill="medina-cedar" />
        {g.arrows.map((points, i) => (
          <Shape key={i} points={points} fill={ARROW_FILLS[i]} />
        ))}
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="medina-cedar" shade="right" />
          ))}
        </g>
      </g>
    </>
  );
}

export const SIGNPOST_TOWER: ArtEntry = {
  Art: SignpostTower,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
