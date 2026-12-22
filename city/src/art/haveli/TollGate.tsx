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
import { chhatri, ChhatriParts, ledge, Shadow } from "./parts";

// Circuit Breaker: the bridge beyond this gate has lost its middle, so the
// boom is down. Carts are turned back here at once instead of queueing on the
// road to find out for themselves.
const TOWERS: readonly Block[] = [0.14, 1.36].map((u) => ({
  u,
  v: 0.2,
  w: 0.46,
  d: 0.46,
  h: 0.98,
}));
const WALL: Block = { u: 0.6, v: 0.28, w: 0.76, d: 0.3, h: 0.86 };
const BOOM = { u: 0.42, v: 0.88, z: 0.26, w: 1.22, d: 0.06, h: 0.17 } as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.14, v: 0.2, w: 1.8, d: 0.62, h: 0 }).top,
  towers: TOWERS.map((block) => ({
    walls: box(frame, block),
    ledge: ledge(frame, block),
    slit: opening(
      frame,
      block,
      "left",
      { at: 0.13, width: 0.2, bottom: 0.52, height: 0.16 },
      { arch: true },
    ),
    side: opening(
      frame,
      block,
      "right",
      { at: 0.13, width: 0.2, bottom: 0.52, height: 0.16 },
      { arch: true },
    ),
    kiosk: chhatri(frame, {
      u: block.u + 0.07,
      v: block.v + 0.07,
      z: 1.06,
      w: 0.32,
      h: 0.2,
    }),
  })),
  wall: box(frame, WALL),
  crest: ledge(frame, WALL, { out: 0, h: 0.08 }),
  arch: opening(
    frame,
    WALL,
    "left",
    { at: 0.12, width: 0.52, bottom: 0, height: 0.4 },
    { arch: true },
  ),
  road: box(frame, { u: 0.7, v: 0.58, w: 0.56, d: 0.5, h: 0.03 }).top,
  river: box(frame, { u: 0.06, v: 1.1, w: 1.88, d: 0.56, h: 0.03 }),
  // The two ends of the bridge, with nothing between them.
  stubs: [
    { v: 1.02, d: 0.22 },
    { v: 1.52, d: 0.34 },
  ].map(({ v, d }) => box(frame, { u: 0.7, v, w: 0.56, d, z: 0.03, h: 0.13 })),
  rubble: [
    { u: 0.8, v: 1.3 },
    { u: 1.04, v: 1.36 },
  ].map(({ u, v }) => box(frame, { u, v, z: 0.03, w: 0.14, d: 0.1, h: 0.06 })),
  posts: [0.36, 1.58].map((u) =>
    box(frame, { u, v: 0.86, w: 0.1, d: 0.1, h: 0.5 }),
  ),
  boom: box(frame, BOOM),
  stripes: [0.14, 0.46, 0.78].map((at) =>
    opening(frame, BOOM, "left", { at, width: 0.16, bottom: 0, height: 0.17 }),
  ),
});

function TollGate({ building }: ArtProps) {
  const g = geometry(plotFrame(building));
  const tower = (i: number) => {
    const { walls, slit, side, ledge: cap, kiosk } = g.towers[i];
    return (
      <>
        <Solid faces={walls} fill="haveli-pink" />
        <Shape d={slit} fill="haveli-shade" shade="left" />
        <Shape d={side} fill="haveli-shade" shade="right" />
        <Solid faces={cap} fill="haveli-lime" />
        <ChhatriParts part={kiosk} />
      </>
    );
  };

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        {tower(0)}
        <Solid faces={g.wall} fill="haveli-rose" />
        <Shape d={g.arch} fill="haveli-shade" shade="left" />
        <Solid faces={g.crest} fill="haveli-lime" />
        {tower(1)}
        <Shape points={g.road} fill="haveli-lime" shade="top" />
        <Solid faces={g.river} fill="haveli-water" />
        <Solid faces={g.stubs[0]} fill="haveli-pink" />
        <g className="detail">
          {g.rubble.map((faces, i) => (
            <Solid key={i} faces={faces} fill="haveli-pink" />
          ))}
        </g>
        <Solid faces={g.stubs[1]} fill="haveli-pink" />
        <Solid faces={g.posts[0]} fill="haveli-timber" />
        <Solid faces={g.boom} fill="haveli-lime" />
        {g.stripes.map((d) => (
          <Shape key={d} d={d} fill="haveli-signal" shade="left" />
        ))}
        <Solid faces={g.posts[1]} fill="haveli-timber" />
      </g>
    </>
  );
}

export const TOLL_GATE: ArtEntry = {
  Art: TollGate,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
