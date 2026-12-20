import type { WorldBuilding } from "@/lib/world";
import { box, opening, plotFrame, polysIn, riseOf, type Frame } from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { Shadow, tiled, TiledRoof } from "./parts";

// Vertical vs Horizontal Scaling: the same families housed two ways. One
// block went up until it could go no higher; across the lane three small
// houses stand in a row, with ground left for a fourth.
const TALL = { u: 0.16, v: 0.35, w: 0.78, d: 0.85, h: 1.95 } as const;
const HOUSES = [0.14, 0.64, 1.14].map((v) => ({
  u: 1.22,
  v,
  w: 0.56,
  d: 0.36,
  h: 0.44,
}));
const FLOORS = [0.62, 1.06, 1.5];

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.16, v: 0.2, w: 1.75, d: 1.4, h: 0 }).top,
  tall: box(frame, TALL),
  roof: tiled(frame, TALL, { rise: 0.3, axis: "v" }),
  door: opening(
    frame,
    TALL,
    "left",
    { at: 0.26, width: 0.26, bottom: 0, height: 0.32 },
    { arch: true },
  ),
  left: FLOORS.flatMap((bottom) =>
    [0.12, 0.48].map((at) =>
      opening(frame, TALL, "left", { at, width: 0.17, bottom, height: 0.22 }),
    ),
  ),
  right: FLOORS.flatMap((bottom) =>
    [0.14, 0.52].map((at) =>
      opening(frame, TALL, "right", { at, width: 0.17, bottom, height: 0.22 }),
    ),
  ),
  bands: (["left", "right"] as const).map((face) =>
    opening(frame, TALL, face, {
      at: 0,
      width: face === "left" ? TALL.w : TALL.d,
      bottom: 0.48,
      height: 0.05,
    }),
  ),
  houses: HOUSES.map((block) => ({
    walls: box(frame, block),
    roof: tiled(frame, block, { rise: 0.18, axis: "u", overhang: 0.05 }),
    door: opening(frame, block, "right", {
      at: 0.11,
      width: 0.14,
      bottom: 0,
      height: 0.28,
    }),
  })),
  pegs: [
    [1.22, 1.64],
    [1.74, 1.64],
    [1.22, 1.9],
    [1.74, 1.9],
  ].map(([u, v]) => box(frame, { u, v, w: 0.05, d: 0.05, h: 0.14 })),
});

function Insulae({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.tall} fill="aqueduct-brick" />
        <Shape d={g.door} fill="aqueduct-timber" shade="left" />
        {g.left.map((d) => (
          <Shape key={d} d={d} fill="aqueduct-shade" shade="left" />
        ))}
        {g.right.map((d) => (
          <Shape key={d} d={d} fill="aqueduct-shade" shade="right" />
        ))}
        <g className="detail">
          <Shape d={g.bands[0]} fill="aqueduct-travertine" shade="left" />
          <Shape d={g.bands[1]} fill="aqueduct-travertine" shade="right" />
        </g>
        <TiledRoof part={g.roof} axis="v" />
        {g.houses.map(({ walls, roof, door }, i) => (
          <g key={i}>
            <Solid faces={walls} fill="aqueduct-travertine" />
            <Shape d={door} fill="aqueduct-timber" shade="right" />
            <TiledRoof part={roof} axis="u" />
          </g>
        ))}
        <g className="detail">
          {g.pegs.map((faces, i) => (
            <Solid key={i} faces={faces} fill="aqueduct-timber" />
          ))}
        </g>
      </g>
    </>
  );
}

export const INSULAE: ArtEntry = {
  Art: Insulae,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
