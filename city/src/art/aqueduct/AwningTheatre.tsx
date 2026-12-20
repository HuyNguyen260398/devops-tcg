import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  onCylinder,
  ring,
  plotFrame,
  polysIn,
  riseOf,
  type Frame,
} from "../kit";
import { Line, Shape } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { lineTo, roundBay, Shadow } from "./parts";

// Elasticity: a theatre whose awning is hauled out over the seats as they
// fill and furled again as they empty. Today the house is half full, so half
// the ring is shaded.
const WALL = { u: 1, v: 1, z: 0, r: 0.86 } as const;
const HEIGHT = 0.78;
const MAST = 0.42;
// The front masts are lowered, or they would stand across the stage.
const LOWERED = 0.12;
// Angles run from the viewer's right, through the front, to the left and
// round the back.
const MASTS = Array.from({ length: 12 }, (_, i) => (Math.PI * i) / 6);
const SHADED = [6, 7, 8, 9, 10, 11];

const geometry = (frame: Frame) => {
  const rim = (angle: number, up: number) => onCylinder(frame, WALL, angle, up);
  const inner = (angle: number) =>
    onCylinder(frame, { ...WALL, r: 0.4 }, angle, HEIGHT + 0.22);
  const step = Math.PI / 6;
  return {
    shadow: box(frame, { u: 0.2, v: 0.2, w: 1.7, d: 1.7, h: 0 }).top,
    wall: cylinder(frame, { ...WALL, h: HEIGHT }),
    tiers: [0.74, 0.58, 0.42].map((r, i) =>
      ring(frame, { ...WALL, z: HEIGHT - 0.08 - i * 0.09, r }),
    ),
    stage: ring(frame, { ...WALL, z: HEIGHT - 0.3, r: 0.25 }),
    bays: [0.14, 0.32, 0.5, 0.68, 0.86].map((turn) =>
      roundBay(frame, WALL, {
        angle: turn * Math.PI,
        half: 0.17,
        bottom: 0.05,
        height: 0.32,
      }),
    ),
    masts: MASTS.map((angle, i) =>
      lineTo(
        rim(angle, HEIGHT - 0.04),
        rim(angle, HEIGHT + (i > 0 && i < 6 ? LOWERED : MAST)),
      ),
    ),
    cloth: SHADED.map((i) => [
      rim(i * step, HEIGHT + MAST),
      rim((i + 1) * step, HEIGHT + MAST),
      inner((i + 1) * step),
      inner(i * step),
    ]),
    // The furled end of the awning, with its hauling rope.
    ropes: [0, 6].map((i) =>
      lineTo(inner(i * step), rim(i * step, HEIGHT + MAST)),
    ),
  };
};

function AwningTheatre({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape d={g.wall.body} fill="aqueduct-travertine" shade="left" />
        <Shape d={g.wall.top} fill="aqueduct-travertine" shade="top" />
        {g.bays.map((d) => (
          <Shape key={d} d={d} fill="aqueduct-shade" shade="left" />
        ))}
        {g.tiers.map((d, i) => (
          <Shape
            key={d}
            d={d}
            fill={i % 2 === 0 ? "aqueduct-brick" : "aqueduct-travertine"}
            shade="top"
          />
        ))}
        <Shape d={g.stage} fill="aqueduct-linen" shade="top" />
        {g.masts.slice(6).map((d) => (
          <Line key={d} d={d} />
        ))}
        {g.cloth.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill={i % 2 === 0 ? "aqueduct-awning" : "aqueduct-linen"}
            shade="top"
          />
        ))}
        <g className="detail">
          {g.ropes.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
        {g.masts.slice(0, 6).map((d) => (
          <Line key={d} d={d} />
        ))}
      </g>
    </>
  );
}

export const AWNING_THEATRE: ArtEntry = {
  Art: AwningTheatre,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
