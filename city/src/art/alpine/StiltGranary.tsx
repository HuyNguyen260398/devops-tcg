import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { chalet, ChaletParts, Shadow } from "./parts";

// Fault Tolerance: a granary on stilts, each capped with a flat stone that
// keeps the mice out. One front stilt has snapped, and nothing above has
// moved: the rest were already carrying the load, so the grain never feels it.
const FLOOR = 0.62;
const STORE: Block = {
  u: 0.35,
  v: 0.35,
  z: FLOOR + 0.1,
  w: 1.3,
  d: 1.2,
  h: 0.62,
};
const DECK: Block = { u: 0.25, v: 0.25, z: FLOOR, w: 1.5, d: 1.4, h: 0.1 };
// Back to front, so a nearer stilt covers a farther one.
const STILTS = [
  [0.35, 0.35],
  [0.95, 0.35],
  [1.55, 0.35],
  [0.35, 1.45],
  [1.55, 1.45],
] as const;
const SNAPPED = [0.95, 1.45] as const;
const POST = 0.12;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.25, v: 0.25, w: 1.6, d: 1.5, h: 0 }).top,
  stilts: STILTS.map(([u, v]) => ({
    post: box(frame, { u, v, w: POST, d: POST, h: FLOOR - 0.1 }),
    cap: box(frame, {
      u: u - 0.07,
      v: v - 0.07,
      z: FLOOR - 0.1,
      w: 0.26,
      d: 0.26,
      h: 0.07,
    }),
  })),
  stump: box(frame, { u: SNAPPED[0], v: SNAPPED[1], w: POST, d: POST, h: 0.2 }),
  fallen: box(frame, { u: 1.02, v: 1.72, w: 0.42, d: 0.1, h: 0.1 }),
  deck: box(frame, DECK),
  store: chalet(frame, STORE, { rise: 0.45, axis: "v", stone: 0.06 }),
  door: opening(frame, STORE, "left", {
    at: 0.48,
    width: 0.34,
    bottom: 0.06,
    height: 0.5,
  }),
  logs: [0.22, 0.36, 0.5].map((bottom) =>
    opening(frame, STORE, "right", { at: 0, width: 1.2, bottom, height: 0.01 }),
  ),
});

function StiltGranary({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        {g.stilts.map(({ post, cap }, i) => (
          <g key={i}>
            <Solid faces={post} fill="alpine-timber" />
            <Solid faces={cap} fill="alpine-stone" />
          </g>
        ))}
        <Solid faces={g.stump} fill="alpine-timber" top="alpine-lamp" />
        <Solid faces={g.deck} fill="alpine-timber" />
        <ChaletParts part={g.store} axis="v">
          <Shape d={g.door} fill="alpine-timber" shade="left" />
          <g className="detail">
            {g.logs.map((d) => (
              <Shape key={d} d={d} fill="alpine-timber" shade="right" />
            ))}
          </g>
        </ChaletParts>
        <Solid faces={g.fallen} fill="alpine-timber" />
      </g>
    </>
  );
}

export const STILT_GRANARY: ArtEntry = {
  Art: StiltGranary,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
