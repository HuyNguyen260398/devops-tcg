import type { WorldBuilding } from "@/lib/world";
import {
  awning,
  box,
  opening,
  parapet,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  chhatri,
  ChhatriParts,
  jharokha,
  JharokhaParts,
  Shadow,
} from "./parts";

// Microservices vs Monolith: every trade in town once worked under the great
// house's one roof. Some have moved out to workshops of their own, each with
// its own door and colours, and now walk their goods across the lane.
const HOUSE: Block = { u: 0.12, v: 0.12, w: 1.28, d: 0.96, h: 1.36 };
const SHOPS = [
  { u: 0.12, h: 0.42, fill: "haveli-indigo" },
  { u: 0.6, h: 0.52, fill: "haveli-marigold" },
  { u: 1.08, h: 0.38, fill: "haveli-rose" },
  { u: 1.56, h: 0.48, fill: "haveli-leaf" },
] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.12, v: 0.12, w: 1.5, d: 1.1, h: 0 }).top,
  house: box(frame, HOUSE),
  roof: parapet(frame, HOUSE, { height: 0.12, inset: 0.08 }),
  kiosks: [0.22, 0.96].map((u) =>
    chhatri(frame, { u, v: 0.4, z: 1.36, w: 0.34, h: 0.24 }),
  ),
  door: opening(
    frame,
    HOUSE,
    "left",
    { at: 0.48, width: 0.32, bottom: 0, height: 0.36 },
    { arch: true },
  ),
  left: [0.12, 0.98].flatMap((at) =>
    [0.22, 0.94].map((bottom) =>
      opening(
        frame,
        HOUSE,
        "left",
        { at, width: 0.18, bottom, height: 0.16 },
        { arch: true },
      ),
    ),
  ),
  right: [0.1, 0.4, 0.7].flatMap((at) =>
    [0.22, 0.6, 0.98].map((bottom) =>
      opening(
        frame,
        HOUSE,
        "right",
        { at, width: 0.16, bottom, height: 0.14 },
        { arch: true },
      ),
    ),
  ),
  balcony: jharokha(frame, HOUSE, "left", { at: 0.44, up: 0.78, width: 0.4 }),
  shops: SHOPS.map(({ u, h, fill }) => {
    const block = { u, v: 1.5, w: 0.34, d: 0.32, h };
    return {
      fill,
      walls: box(frame, block),
      door: opening(frame, block, "left", {
        at: 0.1,
        width: 0.14,
        bottom: 0,
        height: 0.22,
      }),
      awning: awning(frame, block, "left", {
        at: 0,
        width: 0.34,
        up: h - 0.06,
        depth: 0.12,
        drop: 0.08,
      }),
    };
  }),
  // Goods on the lane between them.
  crates: [
    { u: 0.52, v: 1.24 },
    { u: 1.02, v: 1.28 },
    { u: 1.6, v: 1.22 },
  ].map(({ u, v }) => box(frame, { u, v, w: 0.14, d: 0.12, h: 0.12 })),
});

function GreatHouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.house} fill="haveli-pink" />
        <Shape d={g.door} fill="haveli-timber" shade="left" />
        {g.left.map((d) => (
          <Shape key={d} d={d} fill="haveli-shade" shade="left" />
        ))}
        {g.right.map((d) => (
          <Shape key={d} d={d} fill="haveli-shade" shade="right" />
        ))}
        <JharokhaParts part={g.balcony} />
        <Solid faces={g.roof} fill="haveli-lime" />
        <Shape points={g.roof.floor} fill="haveli-rose" shade="top" />
        {g.kiosks.map((part, i) => (
          <ChhatriParts key={i} part={part} />
        ))}
        <g className="detail">
          {g.crates.map((faces, i) => (
            <Solid key={i} faces={faces} fill="haveli-brass" />
          ))}
        </g>
        {g.shops.map(({ walls, door, awning: shade, fill }) => (
          <g key={fill}>
            <Solid faces={walls} fill="haveli-lime" top={fill} />
            <Shape d={door} fill="haveli-timber" shade="left" />
            <Shape points={shade} fill={fill} shade="top" />
          </g>
        ))}
      </g>
    </>
  );
}

export const GREAT_HOUSE: ArtEntry = {
  Art: GreatHouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
