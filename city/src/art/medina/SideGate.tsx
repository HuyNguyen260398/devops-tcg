import type { WorldBuilding } from "@/lib/world";
import {
  box,
  plotFrame,
  polysIn,
  project,
  riseOf,
  type Block,
  type Frame,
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

// AWS NAT Gateway: the side gate that lets residents out. A small gate in
// the wall whose door opens outward only, with a lantern-lit guard room
// beside it: anyone inside can step out and come back, but nobody from
// outside can open it.
const WALL: Block = { u: 0.05, v: 0.6, w: 1.9, d: 0.42, h: 0.85 };
const GUARD: Block = { u: 1.25, v: 0.25, w: 0.6, d: 0.6, h: 1.15 };
const GATE = { at: 0.4, width: 0.46, height: 0.52 } as const;

const geometry = (frame: Frame) => {
  const face = WALL.v + WALL.d;
  const hinge = WALL.u + GATE.at + GATE.width * 0.16;
  const leaf = (z: number, out: number) =>
    project(frame, { u: hinge, v: face + out, z });
  // The step out of the gate, with an arrow on it pointing away.
  const step = box(frame, {
    u: WALL.u + GATE.at,
    v: face,
    w: GATE.width,
    d: 0.5,
    h: 0.04,
  });
  const arrow = (du: number, dv: number) =>
    project(frame, {
      u: WALL.u + GATE.at + GATE.width / 2 + du,
      v: face + dv,
      z: 0.04,
    });
  return {
    shadow: box(frame, { u: 0.05, v: 0.25, w: 1.9, d: 0.77, h: 0 }).top,
    guard: flatBlock(frame, GUARD),
    wall: flatBlock(frame, WALL),
    crown: merlons(frame, WALL),
    gate: gate(frame, WALL, "left", { ...GATE, shut: false }),
    // The door leaf, swung outward on its hinge.
    leaf: [leaf(0, 0), leaf(0, 0.34), leaf(0.5, 0.34), leaf(0.5, 0)],
    step,
    arrow: [
      arrow(-0.06, 0.12),
      arrow(0.06, 0.12),
      arrow(0.06, 0.3),
      arrow(0.12, 0.3),
      arrow(0, 0.44),
      arrow(-0.12, 0.3),
      arrow(-0.06, 0.3),
    ],
  };
};

function SideGate({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.guard} />
        <FlatBlockParts part={g.wall} />
        <Merlons parts={g.crown} />
        <GateParts part={g.gate} tile="medina-blue" />
        <Solid faces={g.step} fill="medina-lime" />
        <Shape points={g.leaf} fill="medina-cedar" shade="right" />
        <g className="detail">
          <Shape points={g.arrow} fill="medina-zellige" />
        </g>
      </g>
    </>
  );
}

export const SIDE_GATE: ArtEntry = {
  Art: SideGate,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
