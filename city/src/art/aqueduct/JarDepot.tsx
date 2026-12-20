import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  dome,
  hull,
  opening,
  project,
  plotFrame,
  polysIn,
  riseOf,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { lineTo, roundBay, Shadow, tiled, TiledRoof } from "./parts";

// Loose Coupling: the potter fires jars whether or not a ship is in, and the
// ship loads whatever is waiting. The depot between them is all either one
// needs to know about.
const KILN = { u: 0.42, v: 0.44, z: 0, r: 0.26 } as const;
const STORE = { u: 0.98, v: 0.16, w: 0.8, d: 0.5, h: 0.72 } as const;
const WHARF = { u: 0.08, v: 0.82, w: 1.84, d: 0.46, h: 0.14 } as const;
const JARS = [0.26, 0.5, 0.74, 0.98, 1.22];

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.12, v: 0.16, w: 1.8, d: 1.1, h: 0 }).top,
  kiln: cylinder(frame, { ...KILN, h: 0.34 }),
  crown: dome(frame, { ...KILN, z: 0.34, rise: 0.34 }),
  mouth: roundBay(frame, KILN, {
    angle: Math.PI * 0.56,
    half: 0.32,
    bottom: 0,
    height: 0.2,
  }),
  flue: cylinder(frame, { ...KILN, z: 0.62, r: 0.08, h: 0.16 }),
  store: box(frame, STORE),
  roof: tiled(frame, STORE, { rise: 0.28, axis: "u" }),
  door: opening(
    frame,
    STORE,
    "left",
    { at: 0.2, width: 0.4, bottom: 0.14, height: 0.26 },
    { arch: true },
  ),
  wharf: box(frame, WHARF),
  jars: JARS.map((u) => ({
    body: cylinder(frame, { u, v: 1.05, z: 0.14, r: 0.095, h: 0.24 }),
    neck: cylinder(frame, { u, v: 1.05, z: 0.38, r: 0.045, h: 0.09 }),
  })),
  water: box(frame, { u: 0.04, v: 1.3, w: 1.92, d: 0.66, h: 0.03 }),
  ship: hull(frame, {
    u: 0.3,
    v: 1.46,
    z: 0.03,
    length: 1.4,
    beam: 0.36,
    freeboard: 0.2,
    sheer: 0.16,
  }),
  mast: lineTo(
    project(frame, { u: 0.9, v: 1.64, z: 0.23 }),
    project(frame, { u: 0.9, v: 1.64, z: 1.05 }),
  ),
  // The yard with its sail furled: the ship is in no hurry.
  yard: box(frame, { u: 0.62, v: 1.61, z: 0.86, w: 0.56, d: 0.06, h: 0.09 }),
});

function JarDepot({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape d={g.kiln.body} fill="aqueduct-brick" shade="left" />
        <Shape d={g.crown} fill="aqueduct-brick" shade="top" />
        <Shape d={g.mouth} fill="aqueduct-awning" shade="left" />
        <g className="detail">
          <Shape d={g.flue.body} fill="aqueduct-brick" shade="left" />
          <Shape d={g.flue.top} fill="aqueduct-shade" shade="top" />
        </g>
        <Solid faces={g.store} fill="aqueduct-travertine" />
        <Shape d={g.door} fill="aqueduct-shade" shade="left" />
        <TiledRoof part={g.roof} axis="u" />
        <Solid faces={g.wharf} fill="aqueduct-travertine" />
        {g.jars.map(({ body, neck }, i) => (
          <g key={i}>
            <Shape d={body.body} fill="aqueduct-tile" shade="left" />
            <Shape d={body.top} fill="aqueduct-tile" shade="top" />
            <Shape d={neck.body} fill="aqueduct-tile" shade="left" />
            <Shape d={neck.top} fill="aqueduct-shade" shade="top" />
          </g>
        ))}
        <Solid faces={g.water} fill="aqueduct-water" />
        <Shape d={g.ship.side} fill="aqueduct-timber" shade="left" />
        <Shape points={g.ship.deck} fill="aqueduct-linen" shade="top" />
        <Line d={g.mast} />
        <Solid faces={g.yard} fill="aqueduct-linen" />
        <g className="detail">
          <Line d={g.ship.stripe} />
        </g>
      </g>
    </>
  );
}

export const JAR_DEPOT: ArtEntry = {
  Art: JarDepot,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
