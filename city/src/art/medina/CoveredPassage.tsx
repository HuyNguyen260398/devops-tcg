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
  gate,
  GateParts,
  Shadow,
  polysIn,
} from "./parts";

// AWS VPC Endpoint: the private covered passage to a neighbour. Two houses
// either side of a lane, joined by a room built across it at first-floor
// height (a sabat): people cross straight from one to the other without
// ever stepping into the public street.
const WEST: Block = { u: 0.08, v: 0.2, w: 0.72, d: 1.5, h: 1.2 };
const EAST: Block = { u: 1.2, v: 0.2, w: 0.72, d: 1.5, h: 1.2 };
const BRIDGE: Block = { u: 0.8, v: 1.1, z: 0.62, w: 0.4, d: 0.6, h: 0.5 };
const LANE = { u: 0.8, v: 0, w: 0.4, d: 2 } as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.08, v: 0.2, w: 1.84, d: 1.5, h: 0 }).top,
  lane: box(frame, { ...LANE, h: 0 }).top,
  west: flatBlock(frame, WEST),
  east: flatBlock(frame, EAST),
  bridge: flatBlock(frame, BRIDGE),
  doors: [
    gate(frame, WEST, "left", { at: 0.2, width: 0.36, height: 0.5 }),
    gate(frame, EAST, "left", { at: 0.2, width: 0.36, height: 0.5 }),
  ],
  window: opening(
    frame,
    BRIDGE,
    "left",
    { at: 0.1, width: 0.2, bottom: 0.14, height: 0.24 },
    { horseshoe: true },
  ),
  side: [0.3, 0.9].map((at) =>
    opening(frame, EAST, "right", {
      at,
      width: 0.16,
      bottom: 0.7,
      height: 0.2,
    }),
  ),
});

function CoveredPassage({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <Shape points={g.lane} fill="medina-lime" shade="top" />
      <g className="building-body">
        <FlatBlockParts part={g.west} />
        <GateParts part={g.doors[0]} tile="medina-blue" />
        <FlatBlockParts part={g.bridge} fill="medina-earth" />
        <Shape d={g.window} fill="medina-cedar" shade="left" />
        <FlatBlockParts part={g.east} />
        <GateParts part={g.doors[1]} />
        <g className="detail">
          {g.side.map((d) => (
            <Shape key={d} d={d} fill="medina-cedar" shade="right" />
          ))}
        </g>
      </g>
    </>
  );
}

export const COVERED_PASSAGE: ArtEntry = {
  Art: CoveredPassage,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
