import type { WorldBuilding } from "@/lib/world";
import {
  awning,
  box,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { chhatri, ChhatriParts, ledge, lineTo, Shadow } from "./parts";

// Idempotency: a cloth printer whose wooden block falls on the mark it has
// already made. The cloth on the table shows the pattern once, however many
// times the block comes down.
const SHOP: Block = { u: 0.3, v: 0.12, w: 1.2, d: 0.72, h: 0.86 };
const TABLE = { u: 0.2, v: 1.3, w: 1.5, d: 0.46, h: 0.26 } as const;
const MARKS = [0.3, 0.66, 1.02];

const geometry = (frame: Frame) => {
  const top = TABLE.h + 0.02;
  const mark = (u: number, inset: number) =>
    box(frame, {
      u: u + inset,
      v: 1.4 + inset,
      z: top,
      w: 0.26 - inset * 2,
      d: 0.26 - inset * 2,
      h: 0,
    }).top;
  return {
    shadow: box(frame, { u: 0.2, v: 0.12, w: 1.7, d: 1.72, h: 0 }).top,
    shop: box(frame, SHOP),
    ledge: ledge(frame, SHOP),
    kiosk: chhatri(frame, { u: 0.42, v: 0.26, z: 0.94, w: 0.34, h: 0.22 }),
    door: opening(
      frame,
      SHOP,
      "left",
      { at: 0.14, width: 0.92, bottom: 0, height: 0.44 },
      { arch: true },
    ),
    shelf: opening(frame, SHOP, "left", {
      at: 0.24,
      width: 0.72,
      bottom: 0.26,
      height: 0.12,
    }),
    window: opening(
      frame,
      SHOP,
      "right",
      { at: 0.24, width: 0.24, bottom: 0.34, height: 0.16 },
      { arch: true },
    ),
    awning: awning(frame, SHOP, "left", {
      at: 0.06,
      width: 1.08,
      up: 0.76,
      depth: 0.3,
      drop: 0.14,
    }),
    legs: [0.24, 1.58].map((u) =>
      box(frame, { u, v: 1.66, w: 0.08, d: 0.08, h: 0.24 }),
    ),
    table: box(frame, { ...TABLE, z: 0.2, h: 0.06 }),
    cloth: box(frame, { u: 0.2, v: 1.34, z: 0.26, w: 1.5, d: 0.42, h: 0.02 }),
    marks: MARKS.map((u) => [mark(u, 0), mark(u, 0.07)]),
    // The block, about to come down on the last mark again.
    block: box(frame, { u: 1.02, v: 1.4, z: 0.44, w: 0.26, d: 0.26, h: 0.1 }),
    handle: box(frame, {
      u: 1.11,
      v: 1.49,
      z: 0.54,
      w: 0.08,
      d: 0.08,
      h: 0.13,
    }),
    // Finished cloth, hung out to dry beside the shop.
    poles: [0.2, 1.1].map((v) =>
      lineTo(
        project(frame, { u: 1.84, v, z: 0 }),
        project(frame, { u: 1.84, v, z: 0.86 }),
      ),
    ),
    drying: [0.24, 0.68].map((v) => [
      project(frame, { u: 1.84, v, z: 0.82 }),
      project(frame, { u: 1.84, v: v + 0.38, z: 0.82 }),
      project(frame, { u: 1.84, v: v + 0.38, z: 0.24 }),
      project(frame, { u: 1.84, v, z: 0.24 }),
    ]),
  };
};

function BlockPrinter({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.shop} fill="haveli-pink" />
        <Shape d={g.window} fill="haveli-shade" shade="right" />
        <Shape d={g.door} fill="haveli-shade" shade="left" />
        <g className="detail">
          <Shape d={g.shelf} fill="haveli-marigold" shade="left" />
        </g>
        <Solid faces={g.ledge} fill="haveli-lime" />
        <ChhatriParts part={g.kiosk} />
        <Shape points={g.awning} fill="haveli-indigo" shade="top" />
        {g.poles.map((d) => (
          <Line key={d} d={d} />
        ))}
        <Shape points={g.drying[0]} fill="haveli-marigold" shade="right" />
        <Shape points={g.drying[1]} fill="haveli-indigo" shade="right" />
        {g.legs.map((faces, i) => (
          <Solid key={i} faces={faces} fill="haveli-timber" />
        ))}
        <Solid faces={g.table} fill="haveli-timber" />
        <Solid faces={g.cloth} fill="haveli-lime" />
        {g.marks.map(([outer, inner], i) => (
          <g key={i}>
            <Shape points={outer} fill="haveli-indigo" shade="top" />
            <g className="detail">
              <Shape points={inner} fill="haveli-marigold" shade="top" />
            </g>
          </g>
        ))}
        <Solid faces={g.block} fill="haveli-timber" />
        <Solid faces={g.handle} fill="haveli-timber" />
      </g>
    </>
  );
}

export const BLOCK_PRINTER: ArtEntry = {
  Art: BlockPrinter,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
