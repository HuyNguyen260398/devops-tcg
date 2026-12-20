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
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { house, HouseParts, Shadow } from "./parts";

// Public CA: the lord's seal office. A two-storey turret on a battered
// stone base, the great gilded seal on its face: the seal everyone in the
// land already recognises, so anything it vouches for is trusted on sight.
const BASE: Block = { u: 0.2, v: 0.2, w: 1.6, d: 1.6, h: 0.35 };
const LOWER: Block = { u: 0.35, v: 0.35, z: 0.35, w: 1.3, d: 1.3, h: 0.8 };
const UPPER: Block = { u: 0.62, v: 0.62, z: 1.15, w: 0.76, d: 0.76, h: 0.65 };

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...BASE, h: 0 }).top,
  base: box(frame, BASE),
  lower: house(frame, LOWER, { rise: 0.32, overhang: 0.14 }),
  upper: house(frame, UPPER, { rise: 0.42, overhang: 0.12 }),
  seal: opening(frame, UPPER, "left", {
    at: 0.2,
    width: 0.36,
    bottom: 0.18,
    height: 0.36,
  }),
  sealInner: opening(frame, UPPER, "left", {
    at: 0.28,
    width: 0.2,
    bottom: 0.26,
    height: 0.2,
  }),
  door: opening(frame, LOWER, "left", {
    at: 0.5,
    width: 0.3,
    bottom: 0,
    height: 0.5,
  }),
  windows: [
    ...[0.2, 0.95].map((at) =>
      opening(frame, LOWER, "left", {
        at,
        width: 0.16,
        bottom: 0.35,
        height: 0.2,
      }),
    ),
    ...[0.3, 0.85].map((at) =>
      opening(frame, LOWER, "right", {
        at,
        width: 0.16,
        bottom: 0.35,
        height: 0.2,
      }),
    ),
  ],
});

function LordsSealTower({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.base} fill="castle-stone" />
        <HouseParts part={g.lower} />
        <Shape d={g.door} fill="castle-timber" shade="left" />
        <HouseParts part={g.upper} />
        <Shape d={g.seal} fill="castle-gold" />
        <Shape d={g.sealInner} fill="castle-vermilion" />
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="castle-timber" />
          ))}
        </g>
      </g>
    </>
  );
}

export const LORDS_SEAL_TOWER: ArtEntry = {
  Art: LordsSealTower,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
