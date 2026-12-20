import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  plotFrame,
  polysIn,
  riseOf,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { basin, BasinParts, Shadow, tiled, TiledRoof } from "./parts";

// Caching: a street cistern kept full from a spring up in the hills. The
// neighbours fill their jars here and save the walk, as long as somebody
// remembers to change the water.
const HOUSE = { u: 0.3, v: 0.3, w: 1.3, d: 0.62, h: 0.95 } as const;
const JARS = [
  { u: 0.34, v: 1.72 },
  { u: 0.6, v: 1.8 },
  { u: 1.68, v: 1.5 },
] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.3, v: 0.3, w: 1.55, d: 1.3, h: 0 }).top,
  house: box(frame, HOUSE),
  roof: tiled(frame, HOUSE, { rise: 0.42, axis: "v" }),
  niche: opening(
    frame,
    HOUSE,
    "left",
    { at: 0.4, width: 0.5, bottom: 0.3, height: 0.34 },
    { arch: true },
  ),
  fall: opening(frame, HOUSE, "left", {
    at: 0.58,
    width: 0.14,
    bottom: 0.2,
    height: 0.38,
  }),
  columns: [0.36, 1.42].map((u) =>
    box(frame, { u, v: 0.93, w: 0.12, d: 0.12, h: 0.92 }),
  ),
  step: box(frame, { u: 0.16, v: 0.94, w: 1.58, d: 0.68, h: 0.08 }),
  pool: basin(
    frame,
    { u: 0.52, v: 0.98, z: 0.08, w: 0.86, d: 0.5, h: 0.24 },
    0.08,
  ),
  jars: JARS.map(({ u, v }) => ({
    body: cylinder(frame, { u, v, z: 0, r: 0.1, h: 0.24 }),
    neck: cylinder(frame, { u, v, z: 0.24, r: 0.05, h: 0.1 }),
  })),
});

function Cistern({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.house} fill="aqueduct-travertine" />
        <Shape d={g.niche} fill="aqueduct-shade" shade="left" />
        <Shape d={g.fall} fill="aqueduct-water" shade="top" />
        <TiledRoof part={g.roof} axis="v" />
        <Solid faces={g.step} fill="aqueduct-travertine" />
        <Solid faces={g.columns[0]} fill="aqueduct-linen" />
        <BasinParts part={g.pool} />
        <Solid faces={g.columns[1]} fill="aqueduct-linen" />
        <g className="detail">
          {g.jars.map(({ body, neck }, i) => (
            <g key={i}>
              <Shape d={body.body} fill="aqueduct-tile" shade="left" />
              <Shape d={body.top} fill="aqueduct-tile" shade="top" />
              <Shape d={neck.body} fill="aqueduct-tile" shade="left" />
              <Shape d={neck.top} fill="aqueduct-shade" shade="top" />
            </g>
          ))}
        </g>
      </g>
    </>
  );
}

export const CISTERN: ArtEntry = {
  Art: Cistern,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
