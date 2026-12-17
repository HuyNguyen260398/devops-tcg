import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  plotFrame,
  project,
  ring,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../Kit";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  gate,
  GateParts,
  Shadow,
  polysIn,
} from "./parts";

// AWS ALB: the riad host who seats guests by request. A riad, blank to
// the street but open in the middle round a courtyard with an orange tree
// and a fountain, and benches by its tiled door: the host reads each
// guest's request at the door and shows them to the room that serves it.
const RIAD: Block = { u: 0.15, v: 0.15, w: 1.7, d: 1.45, h: 1.0 };
const COURT = { u: 1.0, v: 0.875 } as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...RIAD, h: 0 }).top,
  riad: flatBlock(frame, RIAD),
  court: box(frame, {
    u: COURT.u - 0.42,
    v: COURT.v - 0.36,
    z: RIAD.h,
    w: 0.84,
    d: 0.72,
    h: 0,
  }).top,
  fountain: ring(frame, { u: 0.8, v: 0.75, z: RIAD.h, r: 0.13 }),
  trunk: cylinder(frame, { u: 1.2, v: 1.0, z: RIAD.h, r: 0.03, h: 0.25 }),
  crown: ring(frame, { u: 1.2, v: 1.0, z: RIAD.h + 0.3, r: 0.2 }),
  // The tree's crown is a path; its highest point, for the label.
  crownTop: [
    project(frame, { u: 1.2, v: 1.0, z: RIAD.h + 0.3 + 0.2 / Math.SQRT2 }),
  ],
  door: gate(frame, RIAD, "left", { at: 0.6, width: 0.5, height: 0.62 }),
  windows: [
    ...[0.18, 1.34].map((at) =>
      opening(
        frame,
        RIAD,
        "left",
        { at, width: 0.16, bottom: 0.66, height: 0.2 },
        { horseshoe: true },
      ),
    ),
    ...[0.3, 0.95].map((at) =>
      opening(
        frame,
        RIAD,
        "right",
        { at, width: 0.16, bottom: 0.66, height: 0.2 },
        { horseshoe: true },
      ),
    ),
  ],
  benches: [0.2, 1.3].map((u) =>
    box(frame, { u, v: 1.7, w: 0.45, d: 0.16, h: 0.14 }),
  ),
});

function RiadHost({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.riad} />
        <Shape points={g.court} fill="medina-zellige" shade="top" />
        <Shape d={g.fountain} fill="medina-water" shade="top" />
        <Shape d={g.trunk.body} fill="medina-cedar" shade="right" />
        <Shape d={g.crown} fill="medina-zellige" shade="left" />
        <GateParts part={g.door} tile="medina-blue" />
        {g.benches.map((faces, i) => (
          <Solid key={i} faces={faces} fill="medina-earth" />
        ))}
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="medina-cedar" />
          ))}
        </g>
      </g>
    </>
  );
}

export const RIAD_HOST: ArtEntry = {
  Art: RiadHost,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
