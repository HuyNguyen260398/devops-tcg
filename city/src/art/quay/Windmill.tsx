import type { ScreenPoint } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  cylinder,
  gable,
  onCylinder,
  plotFrame,
  project,
  riseOf,
  ring,
  taper,
  type Frame,
  type Poly,
} from "../kit";
import { Line, Shape } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// Prometheus: the windmill lookout. A Dutch smock mill on a brick base,
// with a stage round its waist from which the miller watches the sky and
// the fields: it turns whatever the wind brings into a steady record,
// scraped round after round, the way Prometheus pulls metrics on a beat.
const CENTRE = { u: 1, v: 1 } as const;
const BASE = { ...CENTRE, z: 0, r: 0.56, h: 0.55 } as const;
const STAGE = { ...CENTRE, z: BASE.h, r: 0.76 } as const;
const SMOCK = { ...CENTRE, z: BASE.h, r: 0.44, h: 1.35, top: 0.26 } as const;
const CAP_Z = SMOCK.z + SMOCK.h;
// Sails in screen pixels: four arms from the hub, turned a little off the
// upright, and turning (see .windmill-sails in globals.css).
const ARM = 58;
const BLADE = 10;
const ARM_ANGLES = [
  0.35,
  0.35 + Math.PI / 2,
  0.35 + Math.PI,
  0.35 - Math.PI / 2,
];

const sail = (hub: ScreenPoint, angle: number): Poly => {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const at = (along: number, side: number) => ({
    x: hub.x + dx * along - dy * side,
    y: hub.y + dy * along + dx * side,
  });
  return [at(12, 1), at(ARM, 1), at(ARM, BLADE), at(12, BLADE)];
};

const geometry = (frame: Frame) => {
  const hub = project(frame, { u: 1, v: 1.3, z: CAP_Z + 0.1 });
  const door = (inset: number) => {
    const half = 0.16 - inset;
    const left = onCylinder(frame, BASE, Math.PI / 2 + half, 0);
    const right = onCylinder(frame, BASE, Math.PI / 2 - half, 0);
    const lift = (0.36 - inset) * 32;
    return `M ${left.x} ${left.y} L ${left.x} ${left.y - lift} L ${right.x} ${right.y - lift} L ${right.x} ${right.y} Z`;
  };
  const sails = ARM_ANGLES.map((angle) => sail(hub, angle));

  return {
    shadow: ring(frame, { ...STAGE, z: 0 }),
    base: cylinder(frame, BASE),
    stage: ring(frame, STAGE),
    smock: taper(frame, SMOCK),
    cap: gable(
      frame,
      { u: 0.72, v: 0.72, z: CAP_Z, w: 0.56, d: 0.56, h: 0.04 },
      { rise: 0.24, axis: "u" },
    ),
    door: door(0),
    windows: [0.6, 2.5].map((angle) => {
      const p = onCylinder(frame, { ...SMOCK, r: 0.36 }, angle, 0.55);
      return `M ${p.x - 3} ${p.y - 4} h 6 v 8 h -6 Z`;
    }),
    sails,
    stocks: ARM_ANGLES.map((angle) => {
      const [, end] = sail(hub, angle);
      return `M ${hub.x} ${hub.y} L ${end.x} ${end.y}`;
    }),
    hub,
    outline: [...sails],
  };
};

function Windmill({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <path className="building-shadow" d={g.shadow} />
      <g className="building-body">
        <Shape d={g.base.body} fill="quay-brick" shade="right" />
        <Shape d={g.stage} fill="quay-timber" shade="top" />
        <Shape d={g.smock} fill="quay-shutter" shade="right" />
        <Shape points={g.cap.back} fill="quay-roof" shade="top" />
        <Shape points={g.cap.front} fill="quay-roof" shade="left" />
        <Shape points={g.cap.end} fill="quay-roof" shade="right" />
        <Shape d={g.door} fill="quay-timber" shade="left" />
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="quay-trim" />
          ))}
        </g>
        {/* The sails turn about the hub. They are symmetric under a
            quarter turn, so their box is centred on the hub and CSS can
            spin them about its centre. */}
        <g className="windmill-sails" data-hub={`${g.hub.x},${g.hub.y}`}>
          {g.sails.map((points, i) => (
            <Shape key={i} points={points} fill="quay-sail" />
          ))}
          <g className="detail">
            {g.stocks.map((d) => (
              <Line key={d} d={d} />
            ))}
          </g>
        </g>
      </g>
    </>
  );
}

export const WINDMILL: ArtEntry = {
  Art: Windmill,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const g = geometry(frame);
    return riseOf(frame, [...g.outline, g.cap.back, g.cap.front, g.cap.end]);
  },
};
