import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  box,
  hip,
  opening,
  parapet,
  plotFrame,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { canalHouse, CanalHouseParts } from "./canalHouse";

// Prometheus Federation: the central lookout gathering the others. A tall
// square brick watchtower with a gallery and a glazed lantern on top, from
// which the keeper reads every windmill's signal in turn, beside the small
// office where the readings are written up: one Prometheus scraping the
// others. A plain civic tower, not a church tower.
const TOWER: Block = { u: 0.85, v: 0.35, w: 0.8, d: 0.8, h: 2.0 };
const LANTERN: Block = { u: 1.0, v: 0.5, z: 2.0, w: 0.5, d: 0.5, h: 0.42 };
const OFFICE: Block = { u: 0.15, v: 0.95, w: 0.7, d: 0.85, h: 0.75 };
const TIERS = [0.25, 0.85, 1.45] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...TOWER, h: 0 }).top,
  tower: box(frame, TOWER),
  gallery: parapet(frame, TOWER, { height: 0.14, inset: 0.06 }),
  lantern: box(frame, LANTERN),
  lanternRoof: hip(frame, LANTERN, 0.36),
  panes: (["left", "right"] as const).flatMap((face) =>
    [0.08, 0.28].map((at) =>
      opening(frame, LANTERN, face, {
        at,
        width: 0.14,
        bottom: 0.08,
        height: 0.26,
      }),
    ),
  ),
  windows: (["left", "right"] as const).flatMap((face) =>
    TIERS.map((bottom) =>
      opening(frame, TOWER, face, {
        at: 0.3,
        width: 0.2,
        bottom,
        height: 0.32,
      }),
    ),
  ),
  office: canalHouse(frame, {
    block: OFFICE,
    gable: { kind: "step", rise: 0.5, steps: 2 },
    roofRise: 0.3,
    door: { at: 0.4, width: 0.2 },
    front: [{ bottom: 0.2, height: 0.28, width: 0.16, at: [0.12] }],
  }),
});

function Lookout({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <polygon className="building-shadow" points={pointsAttr(g.shadow)} />
      <g className="building-body">
        <Solid faces={g.tower} fill="quay-brick" />
        <Solid faces={g.gallery} fill="quay-brick" />
        <Shape points={g.gallery.floor} fill="quay-roof" shade="top" />
        <Solid faces={g.lantern} fill="quay-trim" />
        {g.lanternRoof.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="quay-roof"
            shade={i === 3 ? "right" : i === 2 ? "left" : "top"}
          />
        ))}
        {g.windows.slice(0, 1).map((d) => (
          <Shape key={d} d={d} fill="quay-trim" />
        ))}
        <CanalHouseParts house={g.office} />
        <g className="detail">
          {g.windows.slice(1).map((d) => (
            <Shape key={d} d={d} fill="quay-trim" />
          ))}
          {g.panes.map((d) => (
            <Shape key={d} d={d} fill="quay-canal" />
          ))}
        </g>
      </g>
    </>
  );
}

export const LOOKOUT: ArtEntry = {
  Art: Lookout,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const g = geometry(frame);
    return riseOf(frame, [...g.lanternRoof, ...g.office.outline]);
  },
};
