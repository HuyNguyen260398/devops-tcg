import type { WorldBuilding } from "@/lib/world";
import {
  box,
  hip,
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
import { Shadow, strokes } from "./parts";

// Pets vs Cattle: a livestock market in a Sahel town of mud brick. The herd in
// the pen is told apart by ear tags, and any one can stand in for another. The
// cow under the parasol has a name, a rug and a saddlecloth, and no replacement.
const OFFICE: Block = { u: 0.16, v: 0.12, w: 1.06, d: 0.44, h: 0.8 };
const TOWER: Block = { u: 1.22, v: 0.1, w: 0.44, d: 0.48, h: 1.14 };
const PEN = { u0: 0.08, u1: 1.2, v0: 0.72, v1: 1.92 };
const RAIL = 0.2;
const HERD = [
  { u: 0.56, v: 0.8 },
  { u: 0.2, v: 1.26 },
  { u: 0.86, v: 1.24 },
] as const;
const PET = { u: 1.5, v: 1.26 };

// A cow facing the avenue, small enough that its head carries the tag.
const cow = (frame: Frame, { u, v }: { u: number; v: number }) => {
  const legs = strokes(
    frame,
    [
      { u: u + 0.03, v: v + 0.35 },
      { u: u + 0.2, v: v + 0.35 },
      { u: u + 0.2, v: v + 0.05 },
    ].map((foot) => [
      { ...foot, z: 0 },
      { ...foot, z: 0.16 },
    ]),
  );
  const head: Block = {
    u: u + 0.04,
    v: v + 0.36,
    z: 0.26,
    w: 0.14,
    d: 0.12,
    h: 0.18,
  };
  const brow = project(frame, { u: head.u + 0.07, v: head.v + 0.06, z: 0.44 });
  const ear = project(frame, { u: head.u + 0.14, v: head.v + 0.06, z: 0.4 });
  return {
    legs,
    body: box(frame, { u, v, z: 0.14, w: 0.22, d: 0.38, h: 0.23 }),
    head: box(frame, head),
    // Long lyre-shaped horns.
    horns: `M ${brow.x - 2} ${brow.y} q -6 -1 -4 -7 M ${brow.x + 2} ${brow.y} q 6 -1 4 -7`,
    tag: `M ${ear.x} ${ear.y} l 4 1 l 0 4 l -4 -1 Z`,
  };
};

function Cow({
  part,
  hide,
}: {
  readonly part: ReturnType<typeof cow>;
  readonly hide: string;
}) {
  return (
    <>
      <Line d={part.legs} />
      <Solid faces={part.body} fill={hide} />
      <Solid faces={part.head} fill={hide} />
      <Line d={part.horns} className="cow-horns" />
    </>
  );
}

// Timber ends left standing out of the wall, as mud walls keep them for
// climbing up to replaster.
const beams = (frame: Frame, block: Block, count: number, zs: number[]) =>
  strokes(
    frame,
    zs.flatMap((z) =>
      Array.from({ length: count }, (_, i) => {
        const u = block.u + (block.w * (i + 0.5)) / count;
        const v = block.v + block.d;
        return [
          { u, v, z },
          { u, v: v + 0.09, z },
        ];
      }),
    ),
  );

const fence = (
  frame: Frame,
  a: { u: number; v: number },
  b: { u: number; v: number },
  posts: number,
) =>
  strokes(frame, [
    [
      { ...a, z: RAIL },
      { ...b, z: RAIL },
    ],
    ...Array.from({ length: posts }, (_, i) => {
      const t = i / (posts - 1);
      const at = { u: a.u + (b.u - a.u) * t, v: a.v + (b.v - a.v) * t };
      return [
        { ...at, z: 0 },
        { ...at, z: 0.28 },
      ];
    }),
  ]);

const pinnacles = (frame: Frame, block: Block, count: number) =>
  Array.from({ length: count }, (_, i) =>
    hip(
      frame,
      {
        u: block.u + ((block.w - 0.16) * i) / (count - 1),
        v: block.v + block.d - 0.16,
        z: block.h,
        w: 0.16,
        d: 0.16,
        h: 0.04,
      },
      0.2,
    ).slice(2),
  );

const geometry = (frame: Frame) => {
  const { u0, u1, v0, v1 } = PEN;
  const pole = { u: 1.6, v: 1.08 };
  return {
    shadow: box(frame, { u: 0.2, v: 0.14, w: 1.5, d: 1.0, h: 0 }).top,
    ground: box(frame, { u: u0, v: v0, w: u1 - u0, d: v1 - v0, h: 0 }).top,
    office: box(frame, OFFICE),
    tower: box(frame, TOWER),
    officeTops: pinnacles(frame, OFFICE, 4),
    towerTops: pinnacles(frame, TOWER, 2),
    beams: `${beams(frame, OFFICE, 4, [0.6])} ${beams(frame, TOWER, 2, [0.6, 0.86])}`,
    gate: opening(
      frame,
      OFFICE,
      "left",
      { at: 0.38, width: 0.24, bottom: 0, height: 0.28 },
      { arch: true },
    ),
    door: opening(
      frame,
      TOWER,
      "left",
      { at: 0.12, width: 0.18, bottom: 0, height: 0.32 },
      { arch: true },
    ),
    slits: [0.12, 0.34].map((at) =>
      opening(frame, TOWER, "right", {
        at,
        width: 0.08,
        bottom: 0.62,
        height: 0.2,
      }),
    ),
    backFence: `${fence(frame, { u: u0, v: v0 }, { u: u1, v: v0 }, 4)} ${fence(frame, { u: u0, v: v0 }, { u: u0, v: v1 }, 4)}`,
    frontFence: `${fence(frame, { u: u1, v: v0 }, { u: u1, v: v1 }, 4)} ${fence(frame, { u: u0, v: v1 }, { u: u1, v: v1 }, 4)}`,
    herd: HERD.map((at) => cow(frame, at)),
    rug: box(frame, { u: 1.36, v: 1.14, w: 0.5, d: 0.7, h: 0.02 }),
    pet: cow(frame, PET),
    cloth: box(frame, {
      ...PET,
      v: PET.v + 0.1,
      z: 0.37,
      w: 0.22,
      d: 0.16,
      h: 0.03,
    }),
    pole: strokes(frame, [
      [
        { ...pole, z: 0 },
        { ...pole, z: 1.0 },
      ],
    ]),
    parasol: hip(
      frame,
      { u: 1.32, v: 0.8, z: 0.92, w: 0.56, d: 0.56, h: 0 },
      0.24,
    ),
    sign: box(frame, { u: 1.4, v: 1.92, z: 0, w: 0.42, d: 0.05, h: 0.2 }),
    name: strokes(frame, [
      [
        { u: 1.48, v: 1.97, z: 0.1 },
        { u: 1.74, v: 1.97, z: 0.1 },
      ],
    ]),
  };
};

function CattleMarket({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape points={g.ground} fill="world-sand" />
        <Solid faces={g.office} fill="world-mud" />
        {g.officeTops.flat().map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="world-mud"
            shade={i % 2 === 0 ? "left" : "right"}
          />
        ))}
        <Shape d={g.gate} fill="world-shade" shade="left" />
        <Solid faces={g.tower} fill="world-mud" />
        {g.towerTops.flat().map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="world-mud"
            shade={i % 2 === 0 ? "left" : "right"}
          />
        ))}
        <Shape d={g.door} fill="world-shade" shade="left" />
        <g className="detail">
          {g.slits.map((d) => (
            <Shape key={d} d={d} fill="world-shade" shade="right" />
          ))}
          <Line d={g.beams} />
          <Line d={g.backFence} className="market-rail" />
        </g>
        {g.herd.map((part, i) => (
          <g key={i}>
            <Cow part={part} hide="world-hide" />
            <g className="detail">
              <Shape d={part.tag} fill="world-lamp" />
            </g>
          </g>
        ))}
        <Line d={g.frontFence} className="market-rail" />
        <Solid faces={g.rug} fill="world-red" />
        <Line d={g.pole} />
        {g.parasol.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill={i % 2 === 0 ? "world-blue" : "world-cream"}
            shade="top"
          />
        ))}
        <Cow part={g.pet} hide="world-timber" />
        <g className="detail">
          <Solid faces={g.cloth} fill="world-coral" />
        </g>
        <g className="detail">
          <Solid faces={g.sign} fill="world-cream" />
          <Line d={g.name} />
        </g>
      </g>
    </>
  );
}

export const CATTLE_MARKET: ArtEntry = {
  Art: CattleMarket,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
