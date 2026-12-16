import type { WorldBuilding } from "@/lib/world";
import { plotFrame, riseOf, type Frame } from "../kit";
import type { ArtEntry, ArtProps } from "../types";
import { canalHouse, CanalHouseParts, shadowOf } from "./canalHouse";

// NGINX: the quay-front trading house. A broad, double-fronted merchant's
// house facing the canal, its stepped gable over a door up a stoop: every
// visitor comes in at this one front door and is sent on to the right
// room, the way a web server and reverse proxy takes every request first.
const geometry = (frame: Frame) =>
  canalHouse(frame, {
    block: { u: 0.2, v: 0.2, w: 1.6, d: 1.5, h: 1.35 },
    gable: { kind: "step", rise: 1.0, steps: 3 },
    roofRise: 0.55,
    door: { at: 0.66, width: 0.28 },
    front: [
      { bottom: 0.2, height: 0.34, width: 0.2, at: [0.18, 0.4, 1.02, 1.24] },
      { bottom: 0.82, height: 0.34, width: 0.2, at: [0.18, 0.5, 0.92, 1.24] },
      { bottom: 1.5, height: 0.26, width: 0.18, at: [0.56, 0.88] },
    ],
    side: [
      { bottom: 0.2, height: 0.34, width: 0.2, at: [0.25, 0.65, 1.05] },
      { bottom: 0.82, height: 0.34, width: 0.2, at: [0.25, 0.65, 1.05] },
    ],
  });

function TradingHouse({ building }: ArtProps) {
  const house = geometry(plotFrame(building));

  return (
    <>
      {shadowOf(house)}
      <g className="building-body">
        <CanalHouseParts house={house} />
      </g>
    </>
  );
}

export const TRADING_HOUSE: ArtEntry = {
  Art: TradingHouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, geometry(frame).outline);
  },
};
