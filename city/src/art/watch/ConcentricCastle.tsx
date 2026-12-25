import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  parapet,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { flag, FlagParts } from "../world/parts";
import { Fine, Openings, strokes, windows } from "./parts";

// Defense in depth: a concentric Welsh castle. A moat, a low outer wall, a
// high inner wall and a keep: whoever gets past one is looking up at the next.
const INNER: Block = { u: 0.62, v: 0.62, w: 0.76, d: 0.76, h: 0.78 };
const KEEP: Block = { u: 0.84, v: 0.84, z: 0.78, w: 0.32, d: 0.32, h: 0.62 };
const OUT = 0.24;
const FAR = 2 - OUT;
const THICK = 0.12;
const LOW = 0.34;
const OUTER_LEFT: Block = {
  u: OUT,
  v: FAR - THICK,
  w: FAR - OUT,
  d: THICK,
  h: LOW,
};
const OUTER_RIGHT: Block = {
  u: FAR - THICK,
  v: OUT,
  w: THICK,
  d: FAR - OUT,
  h: LOW,
};

// Merlons along the visible top edges of a block.
const merlons = (frame: Frame, block: Block, n: number, h: number) => {
  const z = (block.z ?? 0) + block.h;
  const size = 0.09;
  const along = (extent: number, i: number) =>
    ((extent - size) * i) / Math.max(n - 1, 1);
  return [
    ...Array.from({ length: n - 1 }, (_, i) =>
      box(frame, {
        u: block.u + block.w - size,
        v: block.v + along(block.d, i),
        z,
        w: size,
        d: size,
        h,
      }),
    ),
    ...Array.from({ length: n }, (_, i) =>
      box(frame, {
        u: block.u + along(block.w, i),
        v: block.v + block.d - size,
        z,
        w: size,
        d: size,
        h,
      }),
    ),
  ];
};

const drum = (frame: Frame, u: number, v: number, r: number, h: number) =>
  cylinder(frame, { u, v, z: 0, r, h });

const geometry = (frame: Frame) => {
  const near = OUT + THICK / 2;
  const off = FAR - THICK / 2;
  const lo = INNER.u + 0.02;
  const hi = INNER.u + INNER.w - 0.02;
  return {
    bank: box(frame, { u: 0, v: 0, w: 2, d: 2, h: 0 }).top,
    moat: box(frame, { u: 0.06, v: 0.06, w: 1.88, d: 1.88, h: 0 }).top,
    ripples: strokes(frame, [
      [
        { u: 0.3, v: 1.86, z: 0 },
        { u: 0.55, v: 1.86, z: 0 },
      ],
      [
        { u: 1.4, v: 1.86, z: 0 },
        { u: 1.6, v: 1.86, z: 0 },
      ],
      [
        { u: 1.86, v: 0.5, z: 0 },
        { u: 1.86, v: 0.8, z: 0 },
      ],
      [
        { u: 1.86, v: 1.2, z: 0 },
        { u: 1.86, v: 1.4, z: 0 },
      ],
    ]),
    ward: box(frame, { u: OUT, v: OUT, w: FAR - OUT, d: FAR - OUT, h: 0.02 })
      .top,
    backWalls: [
      box(frame, { u: OUT, v: OUT, w: FAR - OUT, d: THICK, h: LOW }),
      box(frame, { u: OUT, v: OUT, w: THICK, d: FAR - OUT, h: LOW }),
    ],
    backDrum: drum(frame, near, near, 0.12, 0.46),
    innerBack: [
      drum(frame, lo, lo, 0.13, 0.98),
      drum(frame, hi, lo, 0.13, 0.98),
      drum(frame, lo, hi, 0.13, 0.98),
    ],
    inner: box(frame, INNER),
    walk: parapet(frame, INNER, { height: 0.05, inset: 0.09 }).floor,
    innerTeeth: merlons(frame, INNER, 4, 0.09),
    innerSlits: [
      ...windows(frame, INNER, "left", {
        ats: [0.2, 0.53],
        bottoms: [0.5],
        width: 0.04,
        height: 0.16,
      }),
    ],
    innerSide: windows(frame, INNER, "right", {
      ats: [0.24, 0.48],
      bottoms: [0.44],
      width: 0.04,
      height: 0.18,
    }),
    innerGate: opening(
      frame,
      INNER,
      "left",
      { at: 0.28, width: 0.2, bottom: 0, height: 0.4 },
      { arch: true },
    ),
    innerFront: drum(frame, hi, hi, 0.13, 0.98),
    keep: box(frame, KEEP),
    keepTeeth: merlons(frame, KEEP, 3, 0.08),
    keepSlits: windows(frame, KEEP, "left", {
      ats: [0.14],
      bottoms: [0.28],
      width: 0.05,
      height: 0.18,
    }),
    flag: flag(frame, { u: 1, v: 1, z: 1.4, h: 0.5 }),
    sideDrums: [
      drum(frame, off, near, 0.12, 0.46),
      drum(frame, near, off, 0.12, 0.46),
    ],
    outerRight: box(frame, OUTER_RIGHT),
    outerLeft: box(frame, OUTER_LEFT),
    courses: strokes(frame, [
      [
        { u: OUT + 0.16, v: FAR, z: 0.17 },
        { u: 0.72, v: FAR, z: 0.17 },
      ],
      [
        { u: 1.28, v: FAR, z: 0.17 },
        { u: FAR - 0.16, v: FAR, z: 0.17 },
      ],
      [
        { u: FAR, v: OUT + 0.16, z: 0.17 },
        { u: FAR, v: FAR - 0.16, z: 0.17 },
      ],
    ]),
    frontDrum: drum(frame, off, off, 0.12, 0.46),
    gatehouse: box(frame, { u: 0.8, v: 1.6, w: 0.4, d: 0.2, h: 0.5 }),
    gateTeeth: [0.8, 0.955, 1.11].map((u) =>
      box(frame, { u, v: 1.71, z: 0.5, w: 0.09, d: 0.09, h: 0.08 }),
    ),
    gate: opening(
      frame,
      { u: 0.8, v: 1.6, w: 0.4, d: 0.2, h: 0.5 },
      "left",
      { at: 0.1, width: 0.2, bottom: 0, height: 0.26 },
      { arch: true },
    ),
    bridge: box(frame, { u: 0.88, v: 1.8, w: 0.24, d: 0.2, h: 0.03 }),
  };
};

const Drums = ({
  all,
}: {
  readonly all: ReadonlyArray<ReturnType<typeof cylinder>>;
}) => (
  <>
    {all.map(({ body, top }) => (
      <g key={body}>
        <Shape d={body} fill="watch-stone" shade="left" />
        <Shape d={top} fill="watch-slate" shade="top" />
      </g>
    ))}
  </>
);

function ConcentricCastle({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <g className="building-body">
      <Shape points={g.bank} fill="watch-moss" />
      <Shape points={g.moat} fill="watch-water" />
      <Fine>
        <Line d={g.ripples} />
      </Fine>
      <Shape points={g.ward} fill="watch-moss" />
      {g.backWalls.map((faces, i) => (
        <Solid key={i} faces={faces} fill="watch-stone" />
      ))}
      <Drums all={[g.backDrum, ...g.innerBack]} />
      <Solid faces={g.inner} fill="watch-stone" />
      <Shape points={g.walk} fill="watch-slate" shade="top" />
      <Solid faces={g.keep} fill="watch-stone" top="watch-slate" />
      <Fine>
        <Openings all={g.keepSlits} fill="watch-iron" shade="left" />
        {g.keepTeeth.map((faces, i) => (
          <Solid key={i} faces={faces} fill="watch-stone" />
        ))}
        <FlagParts part={g.flag} fill="watch-red" />
        {g.innerTeeth.map((faces, i) => (
          <Solid key={i} faces={faces} fill="watch-stone" />
        ))}
        <Openings all={g.innerSlits} fill="watch-iron" shade="left" />
        <Openings all={g.innerSide} fill="watch-iron" shade="right" />
      </Fine>
      <Shape d={g.innerGate} fill="watch-timber" shade="left" />
      <Drums all={[g.innerFront, ...g.sideDrums]} />
      <Solid faces={g.outerRight} fill="watch-stone" />
      <Solid faces={g.outerLeft} fill="watch-stone" />
      <Fine>
        <Line d={g.courses} />
      </Fine>
      <Drums all={[g.frontDrum]} />
      <Solid faces={g.gatehouse} fill="watch-stone" />
      <Shape d={g.gate} fill="watch-timber" shade="left" />
      <Fine>
        {g.gateTeeth.map((faces, i) => (
          <Solid key={i} faces={faces} fill="watch-stone" />
        ))}
      </Fine>
      <Solid faces={g.bridge} fill="watch-timber" />
    </g>
  );
}

export const CONCENTRIC_CASTLE: ArtEntry = {
  Art: ConcentricCastle,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame))) + 16;
  },
};
