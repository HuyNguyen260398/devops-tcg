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

// SSH: the locked side door and its key-holder. A small door in a tiled
// garden wall with a heavy gilt lock; only someone holding the matching
// key, kept by the key-holder in the hut beside it, can open it and slip
// straight inside.
const WALL: Block = { u: 0.08, v: 0.95, w: 1.84, d: 0.24, h: 0.9 };
const HUT: Block = { u: 1.22, v: 0.25, w: 0.6, d: 0.5, h: 0.7 };

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.08, v: 0.25, w: 1.84, d: 0.94, h: 0 }).top,
  hut: house(frame, HUT, { rise: 0.3, overhang: 0.1 }),
  hutWindow: opening(frame, HUT, "left", {
    at: 0.2,
    width: 0.22,
    bottom: 0.3,
    height: 0.2,
  }),
  key: opening(frame, HUT, "left", {
    at: 0.48,
    width: 0.06,
    bottom: 0.32,
    height: 0.14,
  }),
  wall: box(frame, WALL),
  coping: box(frame, {
    u: WALL.u - 0.04,
    v: WALL.v - 0.04,
    z: WALL.h,
    w: WALL.w + 0.08,
    d: WALL.d + 0.08,
    h: 0.1,
  }),
  door: opening(frame, WALL, "left", {
    at: 0.55,
    width: 0.34,
    bottom: 0,
    height: 0.62,
  }),
  lock: opening(frame, WALL, "left", {
    at: 0.82,
    width: 0.06,
    bottom: 0.26,
    height: 0.1,
  }),
  studs: [0.62, 0.72].map((at) =>
    opening(frame, WALL, "left", {
      at,
      width: 0.03,
      bottom: 0.45,
      height: 0.03,
    }),
  ),
});

function SideDoor({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <HouseParts part={g.hut} />
        <Shape d={g.hutWindow} fill="castle-timber" />
        <Solid faces={g.wall} fill="castle-plaster" />
        <Solid faces={g.coping} fill="castle-roof" />
        <Shape d={g.door} fill="castle-timber" shade="left" />
        <Shape d={g.lock} fill="castle-gold" />
        <g className="detail">
          <Shape d={g.key} fill="castle-gold" />
          {g.studs.map((d) => (
            <Shape key={d} d={d} fill="castle-gold" />
          ))}
        </g>
      </g>
    </>
  );
}

export const SIDE_DOOR: ArtEntry = {
  Art: SideDoor,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
