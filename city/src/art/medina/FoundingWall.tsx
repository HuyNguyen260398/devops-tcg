import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape } from "../Kit";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  merlons,
  Merlons,
  Shadow,
  polysIn,
} from "./parts";

// AWS VPC: the medina wall's founding plaque. A stretch of the town wall
// with a square bastion, and set into it the tiled plaque that records
// the town's founding and the line of its walls: the private network
// every other building in the quarter lives inside.
const WALL: Block = { u: 0.05, v: 0.75, w: 1.9, d: 0.4, h: 0.95 };
const BASTION: Block = { u: 1.2, v: 0.45, w: 0.72, d: 0.9, h: 1.35 };

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.05, v: 0.45, w: 1.9, d: 0.9, h: 0 }).top,
  wall: flatBlock(frame, WALL),
  wallMerlons: merlons(frame, { ...WALL, w: 1.15 }),
  bastion: flatBlock(frame, BASTION),
  bastionMerlons: merlons(frame, BASTION, 0.22),
  frame: opening(frame, WALL, "left", {
    at: 0.22,
    width: 0.66,
    bottom: 0.3,
    height: 0.46,
  }),
  plaque: opening(frame, WALL, "left", {
    at: 0.3,
    width: 0.5,
    bottom: 0.36,
    height: 0.34,
  }),
  // Lines of the inscription.
  lines: [0.6, 0.5, 0.42].map((bottom) =>
    opening(frame, WALL, "left", {
      at: 0.38,
      width: 0.34,
      bottom,
      height: 0.02,
    }),
  ),
  loops: [0.25, 0.55].map((at) =>
    opening(frame, BASTION, "right", {
      at,
      width: 0.06,
      bottom: 0.7,
      height: 0.22,
    }),
  ),
});

function FoundingWall({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.wall} fill="medina-earth" />
        <Merlons parts={g.wallMerlons} fill="medina-earth" />
        <Shape d={g.frame} fill="medina-zellige" />
        <Shape d={g.plaque} fill="medina-brass" />
        <FlatBlockParts part={g.bastion} fill="medina-earth" />
        <Merlons parts={g.bastionMerlons} fill="medina-earth" />
        <g className="detail">
          {g.lines.map((d) => (
            <Shape key={d} d={d} fill="medina-cedar" />
          ))}
          {g.loops.map((d) => (
            <Shape key={d} d={d} fill="medina-cedar" shade="right" />
          ))}
        </g>
      </g>
    </>
  );
}

export const FOUNDING_WALL: ArtEntry = {
  Art: FoundingWall,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
