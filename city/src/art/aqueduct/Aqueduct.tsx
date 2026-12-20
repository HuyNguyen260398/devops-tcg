import type { WorldBuilding } from "@/lib/world";
import { box, opening, plotFrame, polysIn, riseOf, type Frame } from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { basin, BasinParts, Shadow } from "./parts";

// Scalability: an aqueduct still being lengthened. Every arch is the same, so
// carrying the water further means adding another, and the next pier already
// stands in its scaffolding. The channel on top is the part they all share.
const WALL = { u: 0.08, v: 0.5, w: 1.36, d: 0.42, h: 1.15 } as const;
const CHANNEL = { ...WALL, z: 1.15, h: 0.16 } as const;
const PIER = { u: 1.6, v: 0.56, w: 0.22, d: 0.3, h: 0.72 } as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.08, v: 0.5, w: 1.8, d: 0.7, h: 0 }).top,
  wall: box(frame, WALL),
  arches: [0.08, 0.51, 0.94].map((at) =>
    opening(
      frame,
      WALL,
      "left",
      { at, width: 0.34, bottom: 0, height: 0.42 },
      { arch: true },
    ),
  ),
  upper: [0, 1, 2, 3, 4, 5].map((i) =>
    opening(
      frame,
      WALL,
      "left",
      { at: 0.08 + i * 0.21, width: 0.13, bottom: 0.76, height: 0.16 },
      { arch: true },
    ),
  ),
  band: opening(frame, WALL, "left", {
    at: 0,
    width: 1.36,
    bottom: 0.66,
    height: 0.05,
  }),
  channel: basin(frame, CHANNEL, 0.1),
  pier: box(frame, PIER),
  poles: [1.52, 1.86].map((u) =>
    box(frame, { u, v: 0.92, w: 0.05, d: 0.05, h: 1.1 }),
  ),
  deck: box(frame, { u: 1.48, v: 0.88, w: 0.46, d: 0.14, z: 0.74, h: 0.05 }),
  blocks: [
    box(frame, { u: 1.4, v: 1.4, w: 0.24, d: 0.2, h: 0.16 }),
    box(frame, { u: 1.68, v: 1.36, w: 0.22, d: 0.22, h: 0.16 }),
    box(frame, { u: 1.54, v: 1.38, w: 0.22, d: 0.2, z: 0.16, h: 0.16 }),
  ],
  pool: basin(frame, { u: 0.2, v: 1.3, w: 0.8, d: 0.45, h: 0.18 }),
});

function Aqueduct({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.wall} fill="aqueduct-travertine" />
        {g.arches.map((d) => (
          <Shape key={d} d={d} fill="aqueduct-shade" shade="left" />
        ))}
        <g className="detail">
          <Shape d={g.band} fill="aqueduct-brick" shade="left" />
          {g.upper.map((d) => (
            <Shape key={d} d={d} fill="aqueduct-shade" shade="left" />
          ))}
        </g>
        <BasinParts part={g.channel} />
        <Solid faces={g.pier} fill="aqueduct-travertine" />
        {g.poles.map((faces, i) => (
          <Solid key={i} faces={faces} fill="aqueduct-timber" />
        ))}
        <Solid faces={g.deck} fill="aqueduct-timber" />
        <BasinParts part={g.pool} />
        <g className="detail">
          {g.blocks.map((faces, i) => (
            <Solid key={i} faces={faces} fill="aqueduct-travertine" />
          ))}
        </g>
      </g>
    </>
  );
}

export const AQUEDUCT: ArtEntry = {
  Art: Aqueduct,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
