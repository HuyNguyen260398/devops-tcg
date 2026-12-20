import type { WorldBuilding } from "@/lib/world";
import {
  opening,
  parapet,
  plotFrame,
  riseOf,
  box,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { canalHouse, CanalHouseParts, shadowOf } from "./canalHouse";

// AWS Stateful Services: the vault-backed counting house. A merchant's
// house where the accounts are kept, with a low, thick strongroom built
// on beside it behind an iron door: whoever serves you here needs the
// ledger in that vault, so the state has to be kept safe and in one place.
const STRONGROOM: Block = { u: 1.32, v: 0.55, w: 0.55, d: 1.05, h: 0.62 };

const geometry = (frame: Frame) => {
  const bars = [0.24, 0.31].map((along) => {
    const top = box(frame, {
      u: STRONGROOM.u + along,
      v: STRONGROOM.v + STRONGROOM.d,
      z: 0.46,
      w: 0,
      d: 0,
      h: 0,
    }).top[0];
    const foot = box(frame, {
      u: STRONGROOM.u + along,
      v: STRONGROOM.v + STRONGROOM.d,
      z: 0.28,
      w: 0,
      d: 0,
      h: 0,
    }).top[0];
    return `M ${top.x} ${top.y} L ${foot.x} ${foot.y}`;
  });

  return {
    house: canalHouse(frame, {
      block: { u: 0.15, v: 0.2, w: 1.15, d: 1.5, h: 1.25 },
      gable: { kind: "step", rise: 0.8, steps: 3 },
      roofRise: 0.5,
      door: { at: 0.45, width: 0.24 },
      front: [
        { bottom: 0.2, height: 0.32, width: 0.18, at: [0.12, 0.84] },
        { bottom: 0.76, height: 0.32, width: 0.18, at: [0.12, 0.48, 0.84] },
        { bottom: 1.4, height: 0.24, width: 0.16, at: [0.5] },
      ],
    }),
    room: box(frame, STRONGROOM),
    rim: parapet(frame, STRONGROOM, { height: 0.1, inset: 0.06 }),
    ironDoor: opening(frame, STRONGROOM, "right", {
      at: 0.42,
      width: 0.3,
      bottom: 0,
      height: 0.44,
    }),
    grille: opening(frame, STRONGROOM, "left", {
      at: 0.2,
      width: 0.15,
      bottom: 0.28,
      height: 0.18,
    }),
    bars,
  };
};

function CountingHouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      {shadowOf(g.house)}
      <g className="building-body">
        <CanalHouseParts house={g.house} />
        <Solid faces={g.room} fill="quay-brick" />
        <Solid faces={g.rim} fill="quay-brick" />
        <Shape points={g.rim.floor} fill="quay-roof" shade="top" />
        <Shape d={g.ironDoor} fill="quay-roof" shade="right" />
        <g className="detail">
          <Shape d={g.grille} fill="quay-trim" />
          {g.bars.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
      </g>
    </>
  );
}

export const COUNTING_HOUSE: ArtEntry = {
  Art: CountingHouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, geometry(frame).house.outline);
  },
};
