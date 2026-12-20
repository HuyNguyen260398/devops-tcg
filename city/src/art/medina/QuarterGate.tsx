import type { WorldBuilding } from "@/lib/world";
import {
  box,
  plotFrame,
  polysIn,
  opening,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape } from "../KitShapes";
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

// AWS Subnet: the quarter gatehouse. Inside the town wall, an inner wall
// divides the quarters, with one gate to each: the public quarter's
// stands open in a green surround, the private quarter's is shut.
const WALL: Block = { u: 0.05, v: 0.7, w: 1.9, d: 0.5, h: 1.0 };
const ROOM: Block = { u: 0.75, v: 0.35, w: 0.5, d: 0.6, h: 1.35 };

const geometry = (frame: Frame) => {
  return {
    shadow: box(frame, { u: 0.05, v: 0.35, w: 1.9, d: 0.85, h: 0 }).top,
    room: flatBlock(frame, ROOM),
    wall: flatBlock(frame, WALL),
    wallMerlons: merlons(frame, WALL),
    open: gate(frame, WALL, "left", {
      at: 0.18,
      width: 0.5,
      height: 0.62,
      shut: false,
    }),
    shut: gate(frame, WALL, "left", { at: 1.22, width: 0.5, height: 0.62 }),
    window: opening(frame, ROOM, "right", {
      at: 0.22,
      width: 0.16,
      bottom: 1.05,
      height: 0.18,
    }),
  };
};

function QuarterGate({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.room} />
        <FlatBlockParts part={g.wall} />
        <Merlons parts={g.wallMerlons} />
        <GateParts part={g.open} />
        <GateParts part={g.shut} tile="medina-blue" />
        <g className="detail">
          <Shape d={g.window} fill="medina-cedar" shade="right" />
        </g>
      </g>
    </>
  );
}

export const QUARTER_GATE: ArtEntry = {
  Art: QuarterGate,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
