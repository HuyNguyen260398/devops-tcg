import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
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

// AWS Internet Gateway: the great main gate. The town's one wide-open
// public gate, a tall horseshoe arch in a blue and green tiled face
// between two square towers: the way in from the outside world and the
// way out to it.
const LEFT: Block = { u: 0.08, v: 0.5, w: 0.5, d: 0.8, h: 1.5 };
const RIGHT: Block = { u: 1.42, v: 0.5, w: 0.5, d: 0.8, h: 1.5 };
const ARCH: Block = { u: 0.58, v: 0.62, w: 0.84, d: 0.62, h: 1.25 };

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.08, v: 0.5, w: 1.84, d: 0.8, h: 0 }).top,
  towers: [LEFT, RIGHT].map((block) => flatBlock(frame, block)),
  crowns: [LEFT, RIGHT].map((block) => merlons(frame, block, 0.2)),
  arch: flatBlock(frame, ARCH),
  archMerlons: merlons(frame, ARCH, 0.24),
  surround: opening(frame, ARCH, "left", {
    at: 0.05,
    width: 0.74,
    bottom: 0,
    height: 1.08,
  }),
  gate: gate(frame, ARCH, "left", {
    at: 0.12,
    width: 0.6,
    height: 0.72,
    shut: false,
  }),
  loops: [LEFT, RIGHT].flatMap((block) =>
    [0.55, 1.05].map((bottom) =>
      opening(frame, block, "left", {
        at: 0.21,
        width: 0.08,
        bottom,
        height: 0.24,
      }),
    ),
  ),
});

function GreatGate({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.towers[0]} />
        <Merlons parts={g.crowns[0]} />
        <FlatBlockParts part={g.arch} />
        <Merlons parts={g.archMerlons} />
        <Shape d={g.surround} fill="medina-blue" />
        <GateParts part={g.gate} />
        <FlatBlockParts part={g.towers[1]} />
        <Merlons parts={g.crowns[1]} />
        <g className="detail">
          {g.loops.map((d) => (
            <Shape key={d} d={d} fill="medina-cedar" />
          ))}
        </g>
      </g>
    </>
  );
}

export const GREAT_GATE: ArtEntry = {
  Art: GreatGate,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
