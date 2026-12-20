import type { WorldBuilding } from "@/lib/world";
import { awning, plotFrame, riseOf, type Block, type Frame } from "../kit";
import { Shape } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { canalHouse, CanalHouseParts, shadowOf } from "./canalHouse";

// Redis Cluster: a row of linked corner shops. Three narrow canal houses
// wall to wall, each with its own gable and door, under one long awning:
// separate shops that share the stock between them, the way a cluster
// spreads one keyspace over several nodes.
const ROW = { v: 0.3, d: 1.4 } as const;
const HOUSES = [
  { u: 0.1, h: 1.2, kind: "step" },
  { u: 0.7, h: 1.0, kind: "neck" },
  { u: 1.3, h: 1.3, kind: "step" },
] as const;
const WIDTH = 0.6;
const STRIP: Block = { u: 0.1, ...ROW, w: 1.8, h: 1 };

const geometry = (frame: Frame) => ({
  houses: HOUSES.map(({ u, h, kind }, i) =>
    canalHouse(frame, {
      block: { u, ...ROW, w: WIDTH, h },
      gable: { kind, rise: 0.6, steps: 2 },
      roofRise: 0.3,
      door: { at: 0.32, width: 0.18 },
      front: [
        { bottom: 0.18, height: 0.32, width: 0.16, at: [0.08] },
        { bottom: 0.7, height: 0.24, width: 0.14, at: [0.12, 0.34] },
      ],
      side:
        i === HOUSES.length - 1
          ? [
              { bottom: 0.25, height: 0.28, width: 0.18, at: [0.3, 0.9] },
              { bottom: 0.75, height: 0.28, width: 0.18, at: [0.3, 0.9] },
            ]
          : [],
    }),
  ),
  awning: awning(frame, STRIP, "left", {
    at: 0.02,
    width: 1.76,
    up: 0.64,
    depth: 0.22,
    drop: 0.12,
  }),
});

function ShopRow({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      {g.houses.map((house, i) => (
        <g key={i}>{shadowOf(house)}</g>
      ))}
      <g className="building-body">
        {g.houses.map((house, i) => (
          <CanalHouseParts key={i} house={house} />
        ))}
        <Shape points={g.awning} fill="quay-shutter" shade="top" />
      </g>
    </>
  );
}

export const SHOP_ROW: ArtEntry = {
  Art: ShopRow,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(
      frame,
      geometry(frame).houses.flatMap(({ outline }) => outline),
    );
  },
};
