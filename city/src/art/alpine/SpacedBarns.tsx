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

// Blast Radius: four small barns where one big one would have been cheaper.
// Stone walls and bare ground stand between them, so when one burned it burned
// alone, and three quarters of the hay is still dry.
const SIZE = { w: 0.5, d: 0.5, h: 0.42 } as const;
// Back to front. The second is the one that burned.
const BARNS = [
  { u: 0.2, v: 0.2, burnt: false },
  { u: 1.28, v: 0.2, burnt: true },
  { u: 0.2, v: 1.28, burnt: false },
  { u: 1.28, v: 1.28, burnt: false },
] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.15, v: 0.15, w: 1.75, d: 1.75, h: 0 }).top,
  // The wall along u and the wall along v, each in two lengths so that a
  // barn behind one is drawn before it.
  across: [
    box(frame, { u: 0.02, v: 0.96, w: 0.92, d: 0.1, h: 0.2 }),
    box(frame, { u: 1.06, v: 0.96, w: 0.92, d: 0.1, h: 0.2 }),
  ],
  along: [
    box(frame, { u: 0.95, v: 0.02, w: 0.1, d: 0.92, h: 0.2 }),
    box(frame, { u: 0.95, v: 1.06, w: 0.1, d: 0.92, h: 0.2 }),
  ],
  post: box(frame, { u: 0.92, v: 0.92, w: 0.17, d: 0.17, h: 0.3 }),
  barns: BARNS.map(({ u, v, burnt }) => {
    const block: Block = { u, v, ...SIZE };
    return {
      burnt,
      barn: chalet(frame, block, {
        rise: 0.3,
        axis: "v",
        overhang: 0.1,
        stone: 0.1,
        weights: 0,
      }),
      door: opening(frame, block, "left", {
        at: 0.13,
        width: 0.24,
        bottom: 0,
        height: 0.32,
      }),
    };
  }),
});

function SpacedBarns({ building }: ArtProps) {
  const g = geometry(plotFrame(building));
  const barn = (i: number) => {
    const { barn: part, door, burnt } = g.barns[i];
    return (
      <ChaletParts
        part={part}
        axis="v"
        wall={burnt ? "alpine-char" : undefined}
        roof={burnt ? "alpine-char" : undefined}
        snow={burnt ? "alpine-char" : undefined}
      >
        <g className="detail">
          <Shape
            d={door}
            fill={burnt ? "alpine-char" : "alpine-timber"}
            shade="left"
          />
        </g>
      </ChaletParts>
    );
  };

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        {barn(0)}
        <Solid faces={g.along[0]} fill="alpine-stone" />
        {barn(1)}
        <Solid faces={g.across[0]} fill="alpine-stone" />
        <Solid faces={g.across[1]} fill="alpine-stone" />
        <Solid faces={g.post} fill="alpine-stone" />
        {barn(2)}
        <Solid faces={g.along[1]} fill="alpine-stone" />
        {barn(3)}
      </g>
    </>
  );
}

export const SPACED_BARNS: ArtEntry = {
  Art: SpacedBarns,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
