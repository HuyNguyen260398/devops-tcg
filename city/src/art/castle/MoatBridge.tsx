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
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { Banner, banner, house, HouseParts, Shadow } from "./parts";

// AWS Network ACL: the moat bridge checkpoint for the ward. A branch of
// the moat cuts across the ward's edge and the only way over is a bridge
// to a roofed gate; its guards check everyone crossing in either
// direction against the ward's list, whichever house they are bound for.
const WATER = { u: 0, v: 1.05, w: 2, d: 0.45 } as const;
const GATE: Block = { u: 0.45, v: 0.35, w: 1.1, d: 0.55, h: 0.95 };
const BRIDGE: Block = { u: 0.72, v: 0.9, z: 0.08, w: 0.56, d: 0.75, h: 0.06 };

const geometry = (frame: Frame) => {
  const rail = (u: number) => {
    const a = project(frame, { u, v: BRIDGE.v, z: 0.36 });
    const b = project(frame, { u, v: BRIDGE.v + BRIDGE.d, z: 0.36 });
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  };
  return {
    shadow: box(frame, { ...GATE, h: 0 }).top,
    water: box(frame, { ...WATER, h: 0 }).top,
    kerbs: [WATER.v - 0.08, WATER.v + WATER.d].map((v) =>
      box(frame, { u: 0, v, w: 2, d: 0.08, h: 0.1 }),
    ),
    gate: house(frame, GATE, { rise: 0.45, overhang: 0.14 }),
    passage: opening(frame, GATE, "left", {
      at: 0.3,
      width: 0.5,
      bottom: 0,
      height: 0.62,
    }),
    loops: [0.1, 0.88].map((at) =>
      opening(frame, GATE, "left", {
        at,
        width: 0.12,
        bottom: 0.45,
        height: 0.14,
      }),
    ),
    bridge: box(frame, BRIDGE),
    rails: [BRIDGE.u + 0.03, BRIDGE.u + BRIDGE.w - 0.03].map(rail),
    flag: banner(frame, { u: 1.7, v: 0.5, h: 1.15 }),
  };
};

function MoatBridge({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <Shape points={g.water} fill="castle-water" />
      <g className="building-body">
        {g.kerbs.map((faces, i) => (
          <Solid key={i} faces={faces} fill="castle-stone" />
        ))}
        <HouseParts part={g.gate} />
        <Shape d={g.passage} fill="castle-timber" shade="left" />
        <Banner part={g.flag} cloth="castle-vermilion" />
        <Solid faces={g.bridge} fill="castle-timber" />
        <g className="detail">
          {g.loops.map((d) => (
            <Shape key={d} d={d} fill="castle-timber" />
          ))}
          {g.rails.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
      </g>
    </>
  );
}

export const MOAT_BRIDGE: ArtEntry = {
  Art: MoatBridge,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
