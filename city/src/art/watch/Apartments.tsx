import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  taper,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  Course,
  Fine,
  ledge,
  Openings,
  Shadow,
  strokes,
  windows,
} from "./parts";

// Shared responsibility: a New York apartment house. The landlord looks after
// the walls, the fire escape and the water tank on the roof. Each tenant looks
// after their own front door, and every door is a different colour.
const HOUSE: Block = { u: 0.36, v: 0.2, w: 1.2, d: 1.0, h: 2.05 };
const FRONT = HOUSE.v + HOUSE.d;
const TANK = { u: 0.78, v: 0.6 };
const DOORS = [0.08, 0.5, 0.92];
const PAINT = ["watch-blue", "watch-gold", "watch-green"];
const LANDINGS = [0.62, 1.04, 1.46];

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...HOUSE, w: 1.4, d: 1.3, h: 0 }).top,
  house: box(frame, HOUSE),
  base: box(frame, { ...HOUSE, u: 0.33, v: 0.17, w: 1.26, d: 1.06, h: 0.1 }),
  band: box(frame, {
    ...HOUSE,
    u: 0.34,
    v: 0.18,
    z: 0.52,
    w: 1.24,
    d: 1.04,
    h: 0.06,
  }),
  cornice: ledge(frame, HOUSE, { out: 0.08, h: 0.12 }),
  front: windows(frame, HOUSE, "left", {
    ats: [0.1, 0.52, 0.94],
    bottoms: [0.72, 1.14, 1.56],
    width: 0.17,
    height: 0.26,
  }),
  side: windows(frame, HOUSE, "right", {
    ats: [0.14, 0.42, 0.7],
    bottoms: [0.2, 0.72, 1.14, 1.56],
    width: 0.16,
    height: 0.26,
  }),
  doors: DOORS.map((at) =>
    opening(frame, HOUSE, "left", {
      at,
      width: 0.2,
      bottom: 0.1,
      height: 0.36,
    }),
  ),
  knobs: strokes(
    frame,
    DOORS.map((at) => [
      { u: HOUSE.u + at + 0.14, v: FRONT, z: 0.27 },
      { u: HOUSE.u + at + 0.17, v: FRONT, z: 0.27 },
    ]),
  ),
  stoops: DOORS.map((at) =>
    box(frame, { u: HOUSE.u + at, v: FRONT + 0.03, w: 0.2, d: 0.16, h: 0.09 }),
  ),
  // The fire escape: a landing at each floor and a ladder between them.
  landings: LANDINGS.map((z) =>
    box(frame, { u: 0.78, v: FRONT, z, w: 0.5, d: 0.14, h: 0.035 }),
  ),
  rails: strokes(
    frame,
    LANDINGS.flatMap((z) => [
      [
        { u: 0.78, v: FRONT + 0.14, z: z + 0.16 },
        { u: 1.28, v: FRONT + 0.14, z: z + 0.16 },
      ],
      ...[0.78, 0.9, 1.03, 1.15, 1.28].map((u) => [
        { u, v: FRONT + 0.14, z },
        { u, v: FRONT + 0.14, z: z + 0.16 },
      ]),
    ]),
  ),
  ladders: strokes(
    frame,
    [0, 1].map((i) => [
      { u: i ? 1.2 : 0.86, v: FRONT + 0.1, z: LANDINGS[i] },
      { u: i ? 0.86 : 1.2, v: FRONT + 0.1, z: LANDINGS[i + 1] },
    ]),
  ),
  legs: strokes(
    frame,
    [
      [-0.13, 0.13],
      [0.13, 0.13],
      [0.13, -0.13],
    ].map(([du, dv]) => [
      { u: TANK.u + du, v: TANK.v + dv, z: 2.17 },
      { u: TANK.u + du, v: TANK.v + dv, z: 2.42 },
    ]),
  ),
  tank: cylinder(frame, { ...TANK, z: 2.4, r: 0.2, h: 0.4 }),
  hoops: [2.5, 2.66].map((z) => {
    const c = project(frame, { ...TANK, z });
    return `M ${c.x - 9.05} ${c.y} A 9.05 4.53 0 0 0 ${c.x + 9.05} ${c.y}`;
  }),
  lid: taper(frame, { ...TANK, z: 2.8, r: 0.23, h: 0.24, top: 0.012 }),
  // The lid is round, so this is what tells the label how high it goes.
  peak: [project(frame, { ...TANK, z: 3.06 })],
  hut: box(frame, { u: 1.16, v: 0.34, z: 2.17, w: 0.26, d: 0.3, h: 0.24 }),
  hydrant: cylinder(frame, { u: 1.72, v: 1.66, z: 0, r: 0.06, h: 0.2 }),
  bins: [0.3, 0.48].map((u) =>
    cylinder(frame, { u, v: 1.66, z: 0, r: 0.07, h: 0.2 }),
  ),
});

function Apartments({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.house} fill="watch-brick" />
        <Course faces={g.base} fill="watch-stone" />
        <Course faces={g.band} fill="watch-stone" />
        <Openings all={g.front} fill="watch-glass" shade="left" />
        <Openings all={g.side} fill="watch-glass" shade="right" />
        {g.doors.map((d, i) => (
          <Shape key={d} d={d} fill={PAINT[i]} shade="left" />
        ))}
        <Solid faces={g.cornice} fill="watch-stone" top="watch-slate" />
        <Solid faces={g.hut} fill="watch-brick" />
        <Line d={g.legs} />
        <Shape d={g.tank.body} fill="watch-timber" shade="right" />
        <Fine>
          {g.hoops.map((d) => (
            <Line key={d} d={d} />
          ))}
        </Fine>
        <Shape d={g.lid} fill="watch-slate" shade="top" />
        <Fine>
          <Line d={g.knobs} />
          <Line d={g.ladders} className="watch-bar" />
          {g.landings.map((faces, i) => (
            <Solid key={i} faces={faces} fill="watch-iron" />
          ))}
          <Line d={g.rails} />
          {g.stoops.map((faces, i) => (
            <Solid key={i} faces={faces} fill="watch-stone" />
          ))}
          {g.bins.map(({ body, top }) => (
            <g key={body}>
              <Shape d={body} fill="watch-slate" shade="left" />
              <Shape d={top} fill="watch-slate" shade="top" />
            </g>
          ))}
          <Shape d={g.hydrant.body} fill="watch-red" shade="left" />
          <Shape d={g.hydrant.top} fill="watch-red" shade="top" />
        </Fine>
      </g>
    </>
  );
}

export const APARTMENTS: ArtEntry = {
  Art: Apartments,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
