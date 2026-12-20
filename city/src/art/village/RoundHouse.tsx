import {
  onCylinder,
  cylinder,
  plotFrame,
  ring,
  riseOf,
  type Frame,
  Z_UNIT,
} from "../kit";
import { Shape } from "../KitShapes";
import type { ScreenPoint } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import type { ArtEntry, ArtProps } from "../types";

// Container: a Fujian earthen round house. One thick rammed-earth ring
// shelters many households, each in its own rooms, sharing one wall, one
// gate and one roof: processes isolated inside a single container. Blank
// lower walls, a band of small windows high up, a stone-framed gate, and a
// wide grey tile roof open over a round courtyard with a well.
const CENTRE = { u: 1, v: 1 } as const;
const WALL = { ...CENTRE, z: 0, r: 0.78 } as const;
const WALL_H = 1.15;
const PLINTH_H = 0.14;
const ROOF = { ...CENTRE, z: WALL_H, r: 0.94 } as const;
const OPENING = { ...CENTRE, z: WALL_H + 0.06, r: 0.46 } as const;
const COURT = { ...CENTRE, z: WALL_H - 0.12, r: 0.36 } as const;
const WINDOW_ANGLES = [0.55, 0.95, 2.2, 2.6] as const;

const rect = ({ x, y }: ScreenPoint, w: number, h: number) =>
  `M ${x - w / 2} ${y - h / 2} h ${w} v ${h} h ${-w} Z`;

const gate = (frame: Frame, inset: number, height: number) => {
  const half = 0.17 - inset;
  const left = onCylinder(frame, WALL, Math.PI / 2 + half, 0);
  const right = onCylinder(frame, WALL, Math.PI / 2 - half, 0);
  const lift = (height - inset) * Z_UNIT;
  const crown = (left.x + right.x) / 2;
  return `M ${left.x} ${left.y} L ${left.x} ${left.y - lift} Q ${crown} ${left.y - lift - 10} ${right.x} ${right.y - lift} L ${right.x} ${right.y} Z`;
};

const geometry = (frame: Frame) => ({
  plinth: cylinder(frame, { ...WALL, r: WALL.r + 0.02, h: PLINTH_H }),
  wall: cylinder(frame, { ...WALL, h: WALL_H }),
  roof: ring(frame, ROOF),
  opening: ring(frame, OPENING),
  court: ring(frame, COURT),
  well: ring(frame, { ...CENTRE, z: COURT.z, r: 0.07 }),
  windows: WINDOW_ANGLES.map((angle) =>
    rect(onCylinder(frame, WALL, angle, 0.72), 6, 8),
  ),
  gateFrame: gate(frame, 0, 0.58),
  gateDoor: gate(frame, 0.05, 0.58),
  // The roof's highest outline: the far edge of the opening.
  peak: [onCylinder(frame, OPENING, -Math.PI / 2, 0)],
});

function RoundHouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shape d={g.plinth.body} fill="village-stone" shade="right" />
      <g className="building-body">
        <Shape d={g.wall.body} fill="village-earth" shade="right" />
        <Shape d={g.roof} fill="village-roof" shade="top" />
        <Shape d={g.opening} fill="village-earth" shade="left" />
        <Shape d={g.court} fill="village-stone" shade="top" />
        <Shape d={g.gateFrame} fill="village-stone" />
        <Shape d={g.gateDoor} fill="village-timber" shade="right" />
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="village-timber" shade="right" />
          ))}
          <Shape d={g.well} fill="village-stone" shade="left" />
        </g>
      </g>
    </>
  );
}

export const ROUND_HOUSE: ArtEntry = {
  Art: RoundHouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const ys = [
      onCylinder(frame, ROOF, -Math.PI / 2, 0),
      ...geometry(frame).peak,
    ];
    return riseOf(frame, [ys]);
  },
};
