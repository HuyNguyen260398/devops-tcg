import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  plotFrame,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  Shadow,
  windcatcher,
  WindcatcherParts,
} from "./parts";

// Proxy: the relay post where couriers swap. A long, low post house with an
// arcade of stalls along its front, a windcatcher on the roof and the
// post's pennant on a pole: a courier hands his bags over here and a fresh
// rider carries them on, so the far end never sees who first sent them.
const HOUSE: Block = { u: 0.15, v: 0.2, w: 1.55, d: 1.0, h: 0.85 };
const POLE = { u: 1.8, v: 1.5 } as const;
const POLE_H = 1.5;

const geometry = (frame: Frame) => {
  const flagAt = (du: number, z: number) =>
    project(frame, { u: POLE.u - du, v: POLE.v + 0.03, z });
  return {
    shadow: box(frame, { ...HOUSE, h: 0 }).top,
    house: flatBlock(frame, HOUSE),
    arcade: [0.12, 0.6, 1.08].map((at) =>
      opening(
        frame,
        HOUSE,
        "left",
        { at, width: 0.34, bottom: 0, height: 0.5 },
        { pointed: true },
      ),
    ),
    tower: windcatcher(frame, {
      u: 0.3,
      v: 0.3,
      z: HOUSE.h,
      w: 0.32,
      d: 0.32,
      h: 0.65,
    }),
    pole: box(frame, { ...POLE, w: 0.06, d: 0.06, h: POLE_H }),
    pennant: [
      flagAt(0, POLE_H - 0.02),
      flagAt(0.5, POLE_H - 0.12),
      flagAt(0, POLE_H - 0.26),
    ],
    bags: [0.55, 0.9].map((u) =>
      cylinder(frame, { u, v: 1.48, z: 0, r: 0.1, h: 0.2 }),
    ),
  };
};

function RelayPost({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.house} />
        <WindcatcherParts part={g.tower} />
        {g.arcade.map((d) => (
          <Shape key={d} d={d} fill="relay-clay" shade="left" />
        ))}
        <Solid faces={g.pole} fill="relay-timber" />
        <Shape points={g.pennant} fill="relay-tile" />
        <g className="detail">
          {g.bags.map(({ body, top }) => (
            <g key={body}>
              <Shape d={body} fill="relay-cloth" shade="right" />
              <Shape d={top} fill="relay-cloth" shade="top" />
            </g>
          ))}
        </g>
      </g>
    </>
  );
}

export const RELAY_POST: ArtEntry = {
  Art: RelayPost,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const g = geometry(frame);
    return riseOf(frame, [g.tower.cap.top, g.pole.top, g.pennant]);
  },
};
