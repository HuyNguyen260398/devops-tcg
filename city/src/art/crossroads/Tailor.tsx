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
import { Fine, Openings, Shadow, strokes, windows } from "./parts";

// Cost optimization: a Hong Kong tailor in an old shophouse. Nothing is made
// larger than the customer, every bolt of cloth carries a tag that says whose
// it is, and the offcuts sell for next to nothing.
const SHOP: Block = { u: 0.34, v: 0.2, w: 1.0, d: 0.74, h: 0.56 };
// The flats above stand out over the pavement, on pillars.
const FLATS: Block = { u: 0.34, v: 0.2, z: 0.56, w: 1.0, d: 1.06, h: 1.22 };
const FRONT = FLATS.v + FLATS.d;
const FLOORS = [0.1, 0.7];
const PILLARS = [0.34, 0.79, 1.24];
const SIGN: Block = { u: 1.34, v: 0.94, z: 0.72, w: 0.36, d: 0.07, h: 0.92 };
const TABLE: Block = { u: 0.3, v: 1.5, w: 0.86, d: 0.3, h: 0.22 };
const BOLTS = [
  "crossroads-red",
  "crossroads-blue",
  "crossroads-yellow",
  "crossroads-shutter",
];

// The scissors on the sign: two handles and two crossed blades, in tiles
// across the sign and heights up it.
const loop = (across: number, up: number) =>
  Array.from({ length: 9 }, (_, i) => {
    const turn = (i / 8) * Math.PI * 2;
    return [
      across + 0.06 * Math.cos(turn),
      up + 0.08 * Math.sin(turn),
    ] as const;
  });

const geometry = (frame: Frame) => {
  const onSign = ([across, up]: readonly [number, number]) => ({
    u: SIGN.u + across,
    v: SIGN.v + SIGN.d,
    z: (SIGN.z ?? 0) + up,
  });
  return {
    shadow: box(frame, { ...SHOP, w: 1.24, d: 1.3, h: 0 }).top,
    pavement: box(frame, { u: 0.2, v: 0.94, w: 1.24, d: 0.42, h: 0.03 }),
    shop: box(frame, SHOP),
    display: opening(frame, SHOP, "left", {
      at: 0.38,
      width: 0.54,
      bottom: 0.12,
      height: 0.34,
    }),
    door: opening(frame, SHOP, "left", {
      at: 0.1,
      width: 0.2,
      bottom: 0.03,
      height: 0.43,
    }),
    sidePane: opening(frame, SHOP, "right", {
      at: 0.16,
      width: 0.4,
      bottom: 0.14,
      height: 0.3,
    }),
    pillars: PILLARS.map((u) =>
      box(frame, { u, v: FRONT - 0.1, z: 0.03, w: 0.1, d: 0.1, h: 0.53 }),
    ),
    flats: box(frame, FLATS),
    bands: FLOORS.map((z) =>
      box(frame, {
        ...FLATS,
        u: 0.31,
        z: 0.53 + z - 0.1,
        w: 1.06,
        d: 1.09,
        h: 0.07,
      }),
    ),
    verandahs: windows(
      frame,
      FLATS,
      "left",
      {
        ats: [0.08, 0.54],
        bottoms: FLOORS.map((z) => z + 0.03),
        width: 0.38,
        height: 0.32,
      },
      true,
    ),
    rails: windows(frame, FLATS, "left", {
      ats: [0.08, 0.54],
      bottoms: FLOORS.map((z) => z + 0.03),
      width: 0.38,
      height: 0.14,
    }),
    balusters: strokes(
      frame,
      FLOORS.flatMap((floor) =>
        [0.14, 0.2, 0.26, 0.32, 0.38, 0.6, 0.66, 0.72, 0.78, 0.84].map((at) => [
          { u: FLATS.u + at, v: FRONT, z: 0.59 + floor },
          { u: FLATS.u + at, v: FRONT, z: 0.72 + floor },
        ]),
      ),
    ),
    panes: windows(frame, FLATS, "right", {
      ats: [0.12, 0.42, 0.78],
      bottoms: FLOORS.map((z) => z + 0.1),
      width: 0.18,
      height: 0.28,
    }),
    parapet: parapet(frame, FLATS, { height: 0.12 }),
    hut: box(frame, { u: 0.5, v: 0.36, z: 1.78, w: 0.34, d: 0.34, h: 0.28 }),
    sign: box(frame, SIGN),
    scissors: strokes(frame, [
      loop(0.1, 0.18).map(onSign),
      loop(0.26, 0.18).map(onSign),
      (
        [
          [0.13, 0.25],
          [0.24, 0.78],
        ] as const
      ).map(onSign),
      (
        [
          [0.23, 0.25],
          [0.12, 0.78],
        ] as const
      ).map(onSign),
    ]),
    // The bolts lie across the table, each with its tag hanging down.
    table: box(frame, TABLE),
    bolts: BOLTS.map((_, i) =>
      box(frame, {
        u: 0.34 + i * 0.2,
        v: 1.48,
        z: 0.22,
        w: 0.15,
        d: 0.34,
        h: 0.12,
      }),
    ),
    tags: BOLTS.map((_, i) =>
      [
        [0.03, 0.27],
        [0.12, 0.27],
        [0.12, 0.13],
        [0.075, 0.09],
        [0.03, 0.13],
      ].map(([across, z]) =>
        project(frame, { u: 0.34 + i * 0.2 + across, v: 1.83, z }),
      ),
    ),
    // A tape measure laid along the front of the plot.
    tape: box(frame, { u: 1.56, v: 0.5, w: 0.16, d: 1.36, h: 0 }).top,
    marks: strokes(
      frame,
      Array.from({ length: 12 }, (_, i) => [
        { u: 1.72, v: 0.6 + i * 0.105, z: 0 },
        { u: i % 3 ? 1.67 : 1.62, v: 0.6 + i * 0.105, z: 0 },
      ]),
    ),
  };
};

function Tailor({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.pavement} fill="crossroads-stone" />
        <Solid faces={g.shop} fill="crossroads-timber" />
        <Shape d={g.door} fill="crossroads-iron" shade="left" />
        <Shape d={g.display} fill="crossroads-lit" shade="left" />
        <Shape d={g.sidePane} fill="crossroads-lit" shade="right" />
        {g.pillars.map((faces, i) => (
          <Solid key={i} faces={faces} fill="crossroads-cream" />
        ))}
        <Solid faces={g.flats} fill="crossroads-jade" />
        {g.bands.map(({ left, right }, i) => (
          <g key={i} className="crossroads-fine">
            <Shape points={left} fill="crossroads-cream" shade="left" />
            <Shape points={right} fill="crossroads-cream" shade="right" />
          </g>
        ))}
        <Openings all={g.verandahs} fill="crossroads-iron" shade="left" />
        <Openings all={g.panes} fill="crossroads-glass" shade="right" />
        <Fine>
          <Openings all={g.rails} fill="crossroads-cream" shade="left" />
          <Line d={g.balusters} />
        </Fine>
        <Solid faces={g.parapet} fill="crossroads-cream" />
        <Shape points={g.parapet.floor} fill="crossroads-stone" shade="top" />
        <Solid faces={g.hut} fill="crossroads-jade" />
        <Solid faces={g.sign} fill="crossroads-iron" />
        <g className="crossroads-fine">
          <Line d={g.scissors} className="crossroads-neon" />
        </g>
        <Shape points={g.tape} fill="crossroads-yellow" />
        <Fine>
          <Line d={g.marks} />
        </Fine>
        <Solid faces={g.table} fill="crossroads-timber" />
        <Fine>
          {g.bolts.map((faces, i) => (
            <g key={i}>
              <Solid faces={faces} fill={BOLTS[i]} />
              <Shape points={g.tags[i]} fill="crossroads-white" shade="left" />
            </g>
          ))}
        </Fine>
      </g>
    </>
  );
}

export const TAILOR: ArtEntry = {
  Art: Tailor,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
