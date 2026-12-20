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
import { Doorway, doorway, house, HouseParts, Shadow } from "./parts";

// AWS Security Group: the guard post at a house door. Every house keeps
// its own guard box beside its own door, with its own list of who may
// come in and go out: protection that travels with the house, not the
// street.
const HOUSE: Block = { u: 0.2, v: 0.2, w: 1.25, d: 1.05, h: 0.9 };
const BOX: Block = { u: 1.42, v: 1.32, w: 0.42, d: 0.42, h: 0.62 };

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.2, v: 0.2, w: 1.64, d: 1.54, h: 0 }).top,
  house: house(frame, HOUSE, { rise: 0.48 }),
  door: doorway(frame, HOUSE, "left", 0.8, 0.3),
  windows: [0.25, 0.7].map((at) =>
    opening(frame, HOUSE, "right", {
      at,
      width: 0.18,
      bottom: 0.4,
      height: 0.2,
    }),
  ),
  guard: house(frame, BOX, { rise: 0.26, overhang: 0.08 }),
  hatch: opening(frame, BOX, "left", {
    at: 0.1,
    width: 0.22,
    bottom: 0.25,
    height: 0.18,
  }),
  list: opening(frame, BOX, "right", {
    at: 0.12,
    width: 0.18,
    bottom: 0.22,
    height: 0.22,
  }),
  path: box(frame, { u: 1.0, v: 1.25, w: 0.3, d: 0.7, h: 0.02 }),
  fence: box(frame, { u: 0.15, v: 1.75, w: 0.75, d: 0.06, h: 0.3 }),
});

function GuardPost({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <HouseParts part={g.house} />
        <Doorway part={g.door} cloth="castle-vermilion" />
        <Solid faces={g.path} fill="castle-stone" />
        <HouseParts part={g.guard} wall="castle-timber" base="castle-roof" />
        <Shape d={g.hatch} fill="castle-plaster" />
        <Solid faces={g.fence} fill="castle-timber" />
        <g className="detail">
          <Shape d={g.list} fill="castle-plaster" shade="right" />
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="castle-timber" shade="right" />
          ))}
        </g>
      </g>
    </>
  );
}

export const GUARD_POST: ArtEntry = {
  Art: GuardPost,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
