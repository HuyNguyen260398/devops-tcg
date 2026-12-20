import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  box,
  hip,
  opening,
  plotFrame,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// Terraform State: the land registry office. A broad, symmetrical civic
// building on a stone plinth under a hipped slate roof, with a pedimented
// door up a stoop. Inside is the one ledger that records who owns which
// plot: the record every change is checked against before it is made.
const PLINTH: Block = { u: 0.1, v: 0.15, w: 1.8, d: 1.6, h: 0.15 };
const WALLS: Block = { u: 0.15, v: 0.2, z: 0.15, w: 1.7, d: 1.5, h: 1.1 };
const DOOR = { at: 0.71, width: 0.28 } as const;
const FRONT = [
  { bottom: 0.15, at: [0.1, 0.36, 1.18, 1.44] },
  { bottom: 0.62, at: [0.1, 0.36, 0.77, 1.18, 1.44] },
] as const;
const SIDE = [0.12, 0.45, 0.85, 1.18] as const;

const geometry = (frame: Frame) => {
  const face = WALLS.v + WALLS.d;
  const head = (WALLS.z ?? 0) + 0.58;
  const onFront = (along: number, up: number) =>
    project(frame, { u: WALLS.u + along, v: face, z: up });

  return {
    shadow: box(frame, { ...PLINTH, h: 0 }).top,
    plinth: box(frame, PLINTH),
    walls: box(frame, WALLS),
    roof: hip(frame, WALLS, 0.6),
    windows: FRONT.flatMap(({ bottom, at }) =>
      at.map((start) =>
        opening(frame, WALLS, "left", {
          at: start,
          width: 0.16,
          bottom,
          height: 0.34,
        }),
      ),
    ),
    side: [0.15, 0.62].flatMap((bottom) =>
      SIDE.map((start) =>
        opening(frame, WALLS, "right", {
          at: start,
          width: 0.16,
          bottom,
          height: 0.34,
        }),
      ),
    ),
    door: opening(frame, WALLS, "left", {
      ...DOOR,
      bottom: 0,
      height: 0.46,
    }),
    pediment: [
      onFront(DOOR.at - 0.05, head - 0.08),
      onFront(DOOR.at + DOOR.width + 0.05, head - 0.08),
      onFront(DOOR.at + DOOR.width / 2, head + 0.06),
    ],
    stoop: box(frame, {
      u: WALLS.u + DOOR.at - 0.06,
      v: PLINTH.v + PLINTH.d,
      w: DOOR.width + 0.12,
      d: 0.15,
      h: 0.1,
    }),
  };
};

function LandRegistry({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <polygon className="building-shadow" points={pointsAttr(g.shadow)} />
      <g className="building-body">
        <Solid faces={g.plinth} fill="quay-roof" />
        <Solid faces={g.walls} fill="quay-brick" />
        {g.roof.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="quay-roof"
            shade={i === 3 ? "right" : i === 2 ? "left" : "top"}
          />
        ))}
        {g.windows.map((d) => (
          <Shape key={d} d={d} fill="quay-trim" />
        ))}
        <Shape d={g.door} fill="quay-shutter" shade="left" />
        <Shape points={g.pediment} fill="quay-trim" shade="left" />
        <Solid faces={g.stoop} fill="quay-roof" />
        <g className="detail">
          {g.side.map((d) => (
            <Shape key={d} d={d} fill="quay-trim" shade="right" />
          ))}
        </g>
      </g>
    </>
  );
}

export const LAND_REGISTRY: ArtEntry = {
  Art: LandRegistry,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, geometry(frame).roof);
  },
};
