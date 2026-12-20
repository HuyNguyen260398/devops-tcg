import type { WorldBuilding } from "@/lib/world";
import {
  awning,
  box,
  opening,
  plotFrame,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  iwan,
  IwanParts,
  Shadow,
  windcatcher,
  WindcatcherParts,
} from "./parts";

// TCP: the registered courier office. Every parcel is counted in, tied,
// sealed and signed for, and nothing leaves until the last one is
// acknowledged: a tiled seal over the door, a receiving window under an
// awning, and parcels stacked in order by the step.
const OFFICE: Block = { u: 0.2, v: 0.25, w: 1.45, d: 1.25, h: 0.95 };
const PARCELS: readonly Block[] = [
  { u: 0.3, v: 1.62, w: 0.26, d: 0.22, h: 0.18 },
  { u: 0.33, v: 1.64, z: 0.18, w: 0.2, d: 0.18, h: 0.14 },
  { u: 0.62, v: 1.62, w: 0.24, d: 0.22, h: 0.16 },
];

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...OFFICE, h: 0 }).top,
  office: flatBlock(frame, OFFICE),
  tower: windcatcher(frame, {
    u: 0.35,
    v: 0.35,
    z: OFFICE.h,
    w: 0.3,
    d: 0.3,
    h: 0.62,
  }),
  door: iwan(frame, OFFICE, "left", { at: 0.72, width: 0.44, height: 0.62 }),
  seal: opening(frame, OFFICE, "left", {
    at: 0.86,
    width: 0.16,
    bottom: 0.76,
    height: 0.12,
  }),
  window: opening(frame, OFFICE, "right", {
    at: 0.4,
    width: 0.44,
    bottom: 0.3,
    height: 0.28,
  }),
  awning: awning(frame, OFFICE, "right", {
    at: 0.34,
    width: 0.56,
    up: 0.66,
    depth: 0.22,
    drop: 0.14,
  }),
  parcels: PARCELS.map((block) => box(frame, block)),
  // Each parcel is tied with string, across its top.
  strings: PARCELS.map(({ u, v, z = 0, w, d, h }) => {
    const a = project(frame, { u: u + w / 2, v, z: z + h });
    const b = project(frame, { u: u + w / 2, v: v + d, z: z + h });
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }),
});

function CourierOffice({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.office} />
        <WindcatcherParts part={g.tower} />
        <IwanParts part={g.door} />
        <Shape d={g.seal} fill="relay-lapis" />
        <Shape d={g.window} fill="relay-clay" shade="right" />
        <Shape points={g.awning} fill="relay-cloth" shade="top" />
        {g.parcels.map((faces, i) => (
          <Solid key={i} faces={faces} fill="relay-road" />
        ))}
        <g className="detail">
          {g.strings.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
      </g>
    </>
  );
}

export const COURIER_OFFICE: ArtEntry = {
  Art: CourierOffice,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, [geometry(frame).tower.cap.top]);
  },
};
