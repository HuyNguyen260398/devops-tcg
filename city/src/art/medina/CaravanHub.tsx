import type { WorldBuilding } from "@/lib/world";
import {
  box,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  gate,
  GateParts,
  Shadow,
  tileRoof,
  TileRoof,
} from "./parts";

// AWS Transit Gateway: the caravan hub linking the medinas. A big square
// fondouk with a gate on every side, one for each road, under a green
// tiled roof where the caravans meet and swap their loads: one hub every
// town connects to, instead of a road between each pair.
const HALL: Block = { u: 0.15, v: 0.15, w: 1.7, d: 1.7, h: 0.85 };
const LANTERN: Block = { u: 0.65, v: 0.65, z: 0.85, w: 0.7, d: 0.7, h: 0.35 };
const LOADS: readonly Block[] = [
  { u: 1.55, v: 1.88, w: 0.2, d: 0.12, h: 0.16 },
  { u: 1.92, v: 1.6, w: 0.08, d: 0.2, h: 0.14 },
];

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...HALL, h: 0 }).top,
  hall: flatBlock(frame, HALL),
  lantern: box(frame, LANTERN),
  roof: tileRoof(frame, LANTERN, 0.4),
  gates: [
    gate(frame, HALL, "left", { at: 0.25, width: 0.44, height: 0.52 }),
    gate(frame, HALL, "left", { at: 1.0, width: 0.44, height: 0.52 }),
    gate(frame, HALL, "right", { at: 0.25, width: 0.44, height: 0.52 }),
    gate(frame, HALL, "right", { at: 1.0, width: 0.44, height: 0.52 }),
  ],
  loads: LOADS.map((block) => box(frame, block)),
});

function CaravanHub({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.hall} />
        <Solid faces={g.lantern} fill="medina-plaster" />
        <TileRoof slopes={g.roof} />
        {g.gates.map((part, i) => (
          <GateParts
            key={i}
            part={part}
            tile={i % 2 === 0 ? "medina-zellige" : "medina-blue"}
          />
        ))}
        <g className="detail">
          {g.loads.map((faces, i) => (
            <Solid key={i} faces={faces} fill="medina-cedar" />
          ))}
        </g>
      </g>
    </>
  );
}

export const CARAVAN_HUB: ArtEntry = {
  Art: CaravanHub,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
