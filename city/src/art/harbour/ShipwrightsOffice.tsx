import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  awning,
  box,
  opening,
  parapet,
  plotFrame,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// Kubernetes Deployment: the shipwright's office, where the fleet's refits
// are planned before the boatyard carries them out. A low whitewashed house
// with a wide drafting-room window, an ochre door under a canvas awning,
// and a rolled plan propped by the door.
const house: Block = { u: 0.2, v: 0.35, w: 1.6, d: 1.3, h: 0.75 };
const plan: Block = { u: 1.55, v: 1.72, w: 0.06, d: 0.06, h: 0.42 };

const geometry = (frame: Frame) => {
  const pane = (at: number) =>
    opening(frame, house, "left", {
      at,
      width: 0.28,
      bottom: 0.25,
      height: 0.36,
    });
  const sill = box(frame, {
    u: 0.25,
    v: 1.65,
    z: 0.22,
    w: 0.96,
    d: 0,
    h: 0,
  }).top;

  return {
    shadow: box(frame, { ...house, h: 0 }).top,
    house: box(frame, house),
    rim: parapet(frame, house, { height: 0.12 }),
    window: opening(frame, house, "left", {
      at: 0.1,
      width: 0.96,
      bottom: 0.22,
      height: 0.42,
    }),
    panes: [0.15, 0.44, 0.73].map(pane),
    sill: `M ${sill[0].x} ${sill[0].y} L ${sill[1].x} ${sill[1].y}`,
    door: opening(
      frame,
      house,
      "left",
      { at: 1.2, width: 0.26, bottom: 0, height: 0.55 },
      { arch: true },
    ),
    awning: awning(frame, house, "left", {
      at: 1.13,
      width: 0.4,
      up: 0.66,
      depth: 0.22,
      drop: 0.12,
    }),
    sideWindow: opening(frame, house, "right", {
      at: 0.45,
      width: 0.3,
      bottom: 0.3,
      height: 0.3,
    }),
    plan: box(frame, plan),
  };
};

function ShipwrightsOffice({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <polygon className="building-shadow" points={pointsAttr(g.shadow)} />
      <g className="building-body">
        <Solid faces={g.house} fill="harbour-wall" />
        <Solid faces={g.rim} fill="harbour-wall" />
        <Shape points={g.rim.floor} fill="harbour-stone" />
        <Shape d={g.window} fill="harbour-trim" />
        <g className="detail">
          {g.panes.map((d) => (
            <Shape key={d} d={d} fill="harbour-sea" />
          ))}
          <Line d={g.sill} />
          <Shape d={g.sideWindow} fill="harbour-trim" />
          <Solid faces={g.plan} fill="harbour-wall" />
        </g>
        <Shape d={g.door} fill="harbour-accent" />
        <Shape points={g.awning} fill="harbour-accent" shade="top" />
      </g>
    </>
  );
}

export const SHIPWRIGHTS_OFFICE: ArtEntry = {
  Art: ShipwrightsOffice,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, [geometry(frame).rim.top]);
  },
};
