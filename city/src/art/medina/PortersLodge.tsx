import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  project,
  ring,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../Kit";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  Shadow,
  tileRoof,
  TileRoof,
  polysIn,
} from "./parts";

// AWS NLB: the porters' lodge at the gate. A long, low lodge with an open
// arcade where porters wait with their handcarts; each load that comes in
// goes to the next free porter, quickly and without being opened.
const LODGE: Block = { u: 0.15, v: 0.25, w: 1.7, d: 0.95, h: 0.72 };
const PORCH: Block = { u: 0.65, v: 0.45, z: 0.72, w: 0.7, d: 0.55, h: 0.04 };
const CARTS = [0.3, 1.15] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...LODGE, h: 0 }).top,
  lodge: flatBlock(frame, LODGE),
  roof: tileRoof(frame, PORCH, 0.3),
  porch: box(frame, PORCH),
  arcade: [0.12, 0.65, 1.18].map((at) =>
    opening(
      frame,
      LODGE,
      "left",
      { at, width: 0.4, bottom: 0, height: 0.5 },
      { horseshoe: true },
    ),
  ),
  carts: CARTS.map((u) => ({
    bed: box(frame, { u, v: 1.45, z: 0.12, w: 0.5, d: 0.3, h: 0.1 }),
    load: box(frame, {
      u: u + 0.08,
      v: 1.49,
      z: 0.22,
      w: 0.3,
      d: 0.22,
      h: 0.16,
    }),
    wheel: ring(frame, { u: u + 0.25, v: 1.85, z: 0.06, r: 0.1 }),
    handle: (() => {
      const a = project(frame, { u: u + 0.5, v: 1.6, z: 0.2 });
      const b = project(frame, { u: u + 0.75, v: 1.6, z: 0.32 });
      return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
    })(),
  })),
});

function PortersLodge({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.lodge} />
        <Solid faces={g.porch} fill="medina-plaster" />
        <TileRoof slopes={g.roof} />
        {g.arcade.map((d) => (
          <Shape key={d} d={d} fill="medina-earth" shade="left" />
        ))}
        {g.carts.map((cart, i) => (
          <g key={i}>
            <Solid faces={cart.bed} fill="medina-cedar" />
            <Solid faces={cart.load} fill="medina-brass" />
            <g className="detail">
              <Shape d={cart.wheel} fill="medina-cedar" shade="left" />
              <Line d={cart.handle} />
            </g>
          </g>
        ))}
      </g>
    </>
  );
}

export const PORTERS_LODGE: ArtEntry = {
  Art: PortersLodge,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
