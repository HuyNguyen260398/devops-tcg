import type { WorldBuilding } from "@/lib/world";
import { box, opening, plotFrame, polysIn, riseOf, type Frame } from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { basin, BasinParts, Shadow } from "./parts";

// Load Balancing: a water tower with three bronze pipes of one bore, so each
// basin gets the same share. Shut one and the other two carry its water.
const TOWER = { u: 0.22, v: 0.25, w: 1.36, d: 0.66, h: 1.3 } as const;
const TANK = { u: 0.12, v: 0.15, w: 1.56, d: 0.86, z: 1.3, h: 0.34 } as const;
const PIPES = [0.46, 0.9, 1.34];
const BORE = 0.1;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.22, v: 0.25, w: 1.6, d: 1.3, h: 0 }).top,
  tower: box(frame, TOWER),
  niches: [0.46, 0.9].map((at) =>
    opening(
      frame,
      TOWER,
      "left",
      { at: at - 0.09, width: 0.22, bottom: 0.4, height: 0.4 },
      { arch: true },
    ),
  ),
  door: opening(
    frame,
    TOWER,
    "right",
    { at: 0.2, width: 0.26, bottom: 0, height: 0.4 },
    { arch: true },
  ),
  window: opening(frame, TOWER, "right", {
    at: 0.24,
    width: 0.18,
    bottom: 0.78,
    height: 0.2,
  }),
  tank: basin(frame, TANK, 0.1),
  drops: PIPES.map((u) =>
    box(frame, { u: u - BORE / 2, v: 0.92, w: BORE, d: BORE, h: 1.36 }),
  ),
  runs: PIPES.map((u) =>
    box(frame, { u: u - BORE / 2, v: 1.02, w: BORE, d: 0.42, h: BORE }),
  ),
  basins: PIPES.map((u) =>
    basin(frame, { u: u - 0.18, v: 1.44, w: 0.36, d: 0.4, h: 0.2 }, 0.06),
  ),
});

function PipeTower({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.tower} fill="aqueduct-brick" />
        <Shape d={g.door} fill="aqueduct-timber" shade="right" />
        <g className="detail">
          <Shape d={g.window} fill="aqueduct-shade" shade="right" />
          {g.niches.map((d) => (
            <Shape key={d} d={d} fill="aqueduct-travertine" shade="left" />
          ))}
        </g>
        <BasinParts part={g.tank} />
        {g.drops.map((faces, i) => (
          <g key={i}>
            <Solid faces={faces} fill="aqueduct-bronze" />
            <Solid faces={g.runs[i]} fill="aqueduct-bronze" />
            <BasinParts part={g.basins[i]} />
          </g>
        ))}
      </g>
    </>
  );
}

export const PIPE_TOWER: ArtEntry = {
  Art: PipeTower,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
