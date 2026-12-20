import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  iwan,
  IwanParts,
  roofDome,
  Shadow,
} from "./parts";

// Reverse Proxy: the caravanserai gatehouse. One tall tiled portal in a
// long blank wall receives every caravan; behind it the domed inns where
// the travellers are actually lodged are never seen from the road: the
// one public front for the servers behind it.
const INNS: readonly Block[] = [
  { u: 0.1, v: 0.1, w: 0.8, d: 0.6, h: 0.6 },
  { u: 1.1, v: 0.1, w: 0.8, d: 0.6, h: 0.6 },
];
const WALL: Block = { u: 0.05, v: 0.72, w: 1.9, d: 0.34, h: 0.75 };
const PORTAL: Block = { u: 0.62, v: 0.62, w: 0.76, d: 0.52, h: 1.35 };

const domeAt = ({ u, v, w, d, h }: Block) => ({
  u: u + w / 2,
  v: v + d / 2,
  z: h,
});

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.05, v: 0.1, w: 1.9, d: 1.04, h: 0 }).top,
  inns: INNS.map((block) => flatBlock(frame, block)),
  domes: INNS.map((block) => roofDome(frame, domeAt(block), 0.26, 0.5)),
  wall: flatBlock(frame, WALL),
  portal: flatBlock(frame, PORTAL),
  gate: iwan(frame, PORTAL, "left", { at: 0.14, width: 0.48, height: 0.95 }),
  // Small arched niches in the portal's side, and loopholes along the wall.
  niches: [0.12, 0.3].map((at) =>
    opening(
      frame,
      PORTAL,
      "right",
      { at, width: 0.1, bottom: 0.75, height: 0.24 },
      { pointed: true },
    ),
  ),
  slits: [0.12, 0.38, 1.42, 1.68].map((at) =>
    opening(frame, WALL, "left", {
      at,
      width: 0.05,
      bottom: 0.4,
      height: 0.18,
    }),
  ),
});

function Gatehouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        {g.inns.map((inn, i) => (
          <FlatBlockParts key={i} part={inn} />
        ))}
        {g.domes.map((d) => (
          <Shape key={d} d={d} fill="relay-clay" shade="right" />
        ))}
        <FlatBlockParts part={g.wall} />
        <FlatBlockParts part={g.portal} />
        <IwanParts part={g.gate} tile="relay-lapis" />
        <g className="detail">
          {[...g.niches, ...g.slits].map((d) => (
            <Shape key={d} d={d} fill="relay-clay" shade="left" />
          ))}
        </g>
      </g>
    </>
  );
}

export const GATEHOUSE: ArtEntry = {
  Art: Gatehouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const g = geometry(frame);
    const domeTops = INNS.map((block) => {
      const { u, v, z } = domeAt(block);
      return project(frame, { u, v, z: z + 0.5 });
    });
    return riseOf(frame, [g.portal.rim.top, domeTops]);
  },
};
