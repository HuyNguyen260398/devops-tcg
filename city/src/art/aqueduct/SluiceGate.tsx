import type { WorldBuilding } from "@/lib/world";
import { box, opening, plotFrame, polysIn, riseOf, type Frame } from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { Shadow, tiled, TiledRoof } from "./parts";

// Backpressure and Throttling: the flood stands high behind the gate, and
// only what the channel below can carry is let under it. The gate does not
// make the river smaller; it decides how fast the river arrives.
const HOUSES = [0.16, 1.44].map((u) => ({
  u,
  v: 0.84,
  w: 0.38,
  d: 0.42,
  h: 1.1,
}));
const GATE = { u: 0.54, v: 1, w: 0.9, d: 0.1, z: 0.14, h: 0.78 } as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.16, v: 0.1, w: 1.75, d: 1.8, h: 0 }).top,
  flood: box(frame, { u: 0.54, v: 0.06, w: 0.9, d: 0.94, h: 0.62 }),
  back: [0.36, 1.44].map((u) =>
    box(frame, { u, v: 0.06, w: 0.18, d: 0.78, h: 0.72 }),
  ),
  stream: box(frame, { u: 0.54, v: 1.1, w: 0.9, d: 0.84, h: 0.06 }),
  front: [0.36, 1.44].map((u) =>
    box(frame, { u, v: 1.26, w: 0.18, d: 0.68, h: 0.22 }),
  ),
  gate: box(frame, GATE),
  planks: [0.2, 0.42, 0.64].map((at) =>
    opening(frame, GATE, "left", { at, width: 0.04, bottom: 0, height: 0.78 }),
  ),
  straps: [0.14, 0.56].map((bottom) =>
    opening(frame, GATE, "left", { at: 0, width: 0.9, bottom, height: 0.07 }),
  ),
  // White water where the stream comes out under the gate.
  spill: box(frame, { u: 0.6, v: 1.1, w: 0.78, d: 0.18, z: 0.06, h: 0.06 }),
  houses: HOUSES.map((block) => ({
    walls: box(frame, block),
    roof: tiled(frame, block, { rise: 0.22, axis: "u", overhang: 0.06 }),
    slit: opening(
      frame,
      block,
      "left",
      { at: 0.12, width: 0.14, bottom: 0.62, height: 0.2 },
      { arch: true },
    ),
  })),
  beam: box(frame, { u: 0.54, v: 0.98, w: 0.9, d: 0.14, z: 0.98, h: 0.1 }),
  wheel: box(frame, { u: 0.92, v: 0.98, w: 0.14, d: 0.14, z: 1.08, h: 0.16 }),
});

function SluiceGate({ building }: ArtProps) {
  const g = geometry(plotFrame(building));
  const house = (i: number) => (
    <>
      <Solid faces={g.houses[i].walls} fill="aqueduct-brick" />
      <g className="detail">
        <Shape d={g.houses[i].slit} fill="aqueduct-shade" shade="left" />
      </g>
      <TiledRoof part={g.houses[i].roof} axis="u" />
    </>
  );

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.back[0]} fill="aqueduct-travertine" />
        <Solid faces={g.flood} fill="aqueduct-water" />
        <Solid faces={g.back[1]} fill="aqueduct-travertine" />
        {house(0)}
        <Solid faces={g.front[0]} fill="aqueduct-travertine" />
        <Solid faces={g.stream} fill="aqueduct-water" />
        <Solid faces={g.gate} fill="aqueduct-timber" />
        <g className="detail">
          {g.planks.map((d) => (
            <Shape key={d} d={d} fill="aqueduct-shade" shade="left" />
          ))}
        </g>
        {g.straps.map((d) => (
          <Shape key={d} d={d} fill="aqueduct-bronze" shade="left" />
        ))}
        <Solid faces={g.spill} fill="aqueduct-linen" />
        <Solid faces={g.beam} fill="aqueduct-timber" />
        <Solid faces={g.wheel} fill="aqueduct-bronze" />
        {house(1)}
        <Solid faces={g.front[1]} fill="aqueduct-travertine" />
      </g>
    </>
  );
}

export const SLUICE_GATE: ArtEntry = {
  Art: SluiceGate,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
