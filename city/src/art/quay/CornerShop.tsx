import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  awning,
  box,
  cylinder,
  plotFrame,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { canalHouse, CanalHouseParts, shadowOf } from "./canalHouse";

// Redis: the corner shop with everything to hand. A small canal house with
// a wide shop window under a green awning and its goods set out by the
// door, so a customer is served at once without a trip to the warehouse:
// an in-memory store in front of slower storage.
const BLOCK: Block = { u: 0.35, v: 0.3, w: 1.25, d: 1.3, h: 1.05 };

const geometry = (frame: Frame) => ({
  house: canalHouse(frame, {
    block: BLOCK,
    gable: { kind: "step", rise: 0.75, steps: 2 },
    roofRise: 0.4,
    door: { at: 0.85, width: 0.24 },
    front: [
      { bottom: 0.16, height: 0.4, width: 0.6, at: [0.12] },
      { bottom: 0.68, height: 0.26, width: 0.2, at: [0.2, 0.82] },
      { bottom: 1.15, height: 0.22, width: 0.2, at: [0.52] },
    ],
    side: [
      { bottom: 0.25, height: 0.3, width: 0.2, at: [0.3, 0.8] },
      { bottom: 0.68, height: 0.26, width: 0.2, at: [0.3, 0.8] },
    ],
  }),
  awning: awning(frame, BLOCK, "left", {
    at: 0.06,
    width: 0.72,
    up: 0.62,
    depth: 0.26,
    drop: 0.16,
  }),
  goods: [
    box(frame, { u: 0.4, v: 1.66, w: 0.24, d: 0.2, h: 0.18 }),
    box(frame, { u: 0.68, v: 1.66, w: 0.2, d: 0.2, h: 0.14 }),
  ],
  barrel: cylinder(frame, { u: 1.47, v: 1.78, z: 0, r: 0.09, h: 0.22 }),
});

function CornerShop({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      {shadowOf(g.house)}
      <g className="building-body">
        <CanalHouseParts house={g.house} />
        <Shape points={g.awning} fill="quay-shutter" shade="top" />
        <g className="detail">
          {g.goods.map((faces) => (
            <Solid
              key={pointsAttr(faces.top)}
              faces={faces}
              fill="quay-timber"
            />
          ))}
          <Shape d={g.barrel.body} fill="quay-timber" shade="right" />
          <Shape d={g.barrel.top} fill="quay-timber" shade="top" />
        </g>
      </g>
    </>
  );
}

export const CORNER_SHOP: ArtEntry = {
  Art: CornerShop,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, geometry(frame).house.outline);
  },
};
