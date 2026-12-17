import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../Kit";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  gate,
  GateParts,
  Shadow,
  polysIn,
} from "./parts";

// AWS CIDR: the surveyor's house with the plot map. A plain plastered
// house, and on a table before its door the surveyor's map of the town
// ruled into numbered plots: the block of addresses the town owns, and
// how it is cut into smaller blocks.
const HOUSE: Block = { u: 0.2, v: 0.15, w: 1.35, d: 1.15, h: 1.05 };
const TABLE: Block = { u: 0.35, v: 1.45, w: 1.1, d: 0.42, h: 0.32 };
const CUTS_U = [0.55, 0.9] as const;

const geometry = (frame: Frame) => {
  const z = TABLE.h;
  const top = (u: number, v: number) => project(frame, { u, v, z });
  return {
    shadow: box(frame, { ...HOUSE, h: 0 }).top,
    house: flatBlock(frame, HOUSE),
    door: gate(frame, HOUSE, "left", { at: 0.42, width: 0.44, height: 0.56 }),
    windows: [
      ...[0.12, 1.02].map((at) =>
        opening(frame, HOUSE, "left", {
          at,
          width: 0.16,
          bottom: 0.66,
          height: 0.18,
        }),
      ),
      ...[0.25, 0.7].map((at) =>
        opening(frame, HOUSE, "right", {
          at,
          width: 0.16,
          bottom: 0.66,
          height: 0.18,
        }),
      ),
    ],
    table: box(frame, TABLE),
    map: box(frame, {
      u: TABLE.u + 0.08,
      v: TABLE.v + 0.06,
      z,
      w: TABLE.w - 0.16,
      d: TABLE.d - 0.12,
      h: 0,
    }).top,
    // The map ruled into plots: one cut across, and cuts down it.
    cuts: [
      ...CUTS_U.map((u) => {
        const a = top(TABLE.u + u, TABLE.v + 0.06);
        const b = top(TABLE.u + u, TABLE.v + TABLE.d - 0.06);
        return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
      }),
      (() => {
        const v = TABLE.v + TABLE.d / 2;
        const a = top(TABLE.u + 0.08, v);
        const b = top(TABLE.u + TABLE.w - 0.08, v);
        return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
      })(),
    ],
  };
};

function SurveyorHouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.house} />
        <GateParts part={g.door} tile="medina-blue" />
        <Solid faces={g.table} fill="medina-cedar" />
        <Shape points={g.map} fill="medina-lime" shade="top" />
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="medina-cedar" />
          ))}
          {g.cuts.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
      </g>
    </>
  );
}

export const SURVEYOR_HOUSE: ArtEntry = {
  Art: SurveyorHouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
