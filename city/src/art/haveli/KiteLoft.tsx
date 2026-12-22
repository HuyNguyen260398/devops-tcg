import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  parapet,
  plotFrame,
  polysIn,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  chhatri,
  ChhatriParts,
  jharokha,
  JharokhaParts,
  lineTo,
  Shadow,
} from "./parts";

// Retries with Backoff and Jitter: when the wind drops, the kite-flier waits
// before the next launch, and longer each time. The gap to the third kite is
// about twice the gap to the second, and no two launches look the same.
const TOWER: Block = { u: 0.2, v: 0.2, w: 0.86, d: 0.86, h: 1.6 };
const KITES = [
  { u: 1.3, z: 1.5, fill: "haveli-rose" },
  { u: 1.49, z: 1.98, fill: "haveli-marigold" },
  { u: 1.84, z: 2.4, fill: "haveli-indigo" },
] as const;

const geometry = (frame: Frame) => {
  const roof = parapet(frame, TOWER, { height: 0.16, inset: 0.08 });
  const hand = project(frame, { u: 1.0, v: 0.4, z: 1.78 });
  return {
    shadow: box(frame, { u: 0.2, v: 0.2, w: 1.1, d: 1.05, h: 0 }).top,
    tower: box(frame, TOWER),
    bands: [0.62, 1.2].flatMap((bottom) => [
      opening(frame, TOWER, "left", {
        at: 0,
        width: 0.86,
        bottom,
        height: 0.05,
      }),
      opening(frame, TOWER, "right", {
        at: 0,
        width: 0.86,
        bottom,
        height: 0.05,
      }),
    ]),
    door: opening(
      frame,
      TOWER,
      "left",
      { at: 0.28, width: 0.3, bottom: 0, height: 0.32 },
      { arch: true },
    ),
    windows: [0.12, 0.52].flatMap((at) => [
      opening(
        frame,
        TOWER,
        "left",
        { at, width: 0.2, bottom: 1.3, height: 0.12 },
        { arch: true },
      ),
      opening(
        frame,
        TOWER,
        "right",
        { at, width: 0.2, bottom: 1.3, height: 0.12 },
        { arch: true },
      ),
    ]),
    balconies: [
      jharokha(frame, TOWER, "left", { at: 0.26, up: 0.72, width: 0.34 }),
      jharokha(frame, TOWER, "right", { at: 0.26, up: 0.72, width: 0.34 }),
    ],
    roof,
    kiosk: chhatri(frame, { u: 0.34, v: 0.34, z: 1.6, w: 0.44, h: 0.34 }),
    kites: KITES.map(({ u, z, fill }) => {
      const at = (du: number, dz: number) =>
        project(frame, { u: u + du, v: 0.12, z: z + dz });
      return {
        fill,
        sail: [at(0, 0.24), at(0.15, 0), at(0, -0.24), at(-0.15, 0)],
        spar: lineTo(at(0, 0.24), at(0, -0.24)),
        string: lineTo(hand, at(0, -0.24)),
      };
    }),
    // Spare kites and a reel of string in the yard.
    stand: box(frame, { u: 0.3, v: 1.42, w: 0.7, d: 0.26, h: 0.2 }),
    spares: [0.44, 0.68].map((u) => [
      project(frame, { u, v: 1.55, z: 0.52 }),
      project(frame, { u: u + 0.12, v: 1.55, z: 0.36 }),
      project(frame, { u, v: 1.55, z: 0.2 }),
      project(frame, { u: u - 0.12, v: 1.55, z: 0.36 }),
    ]),
    reel: box(frame, { u: 1.3, v: 1.45, w: 0.16, d: 0.26, h: 0.16 }),
  };
};

function KiteLoft({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.tower} fill="haveli-pink" />
        <Shape d={g.door} fill="haveli-timber" shade="left" />
        {g.windows.map((d, i) => (
          <Shape
            key={d}
            d={d}
            fill="haveli-shade"
            shade={i % 2 === 0 ? "left" : "right"}
          />
        ))}
        <g className="detail">
          {g.bands.map((d, i) => (
            <Shape
              key={d}
              d={d}
              fill="haveli-lime"
              shade={i % 2 === 0 ? "left" : "right"}
            />
          ))}
        </g>
        {g.balconies.map((part) => (
          <JharokhaParts key={part.face} part={part} />
        ))}
        <Solid faces={g.roof} fill="haveli-lime" />
        <Shape points={g.roof.floor} fill="haveli-rose" shade="top" />
        <ChhatriParts part={g.kiosk} fill="haveli-rose" />
        <Solid faces={g.stand} fill="haveli-timber" />
        <g className="detail">
          <Shape points={g.spares[0]} fill="haveli-marigold" shade="left" />
          <Shape points={g.spares[1]} fill="haveli-rose" shade="left" />
          <Solid faces={g.reel} fill="haveli-indigo" />
        </g>
        {g.kites.map(({ sail, spar, string, fill }) => (
          <g key={fill}>
            <Line d={string} />
            <Shape points={sail} fill={fill} shade="top" />
            <Line d={spar} />
          </g>
        ))}
      </g>
    </>
  );
}

export const KITE_LOFT: ArtEntry = {
  Art: KiteLoft,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
