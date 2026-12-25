import type { WorldBuilding } from "@/lib/world";
import {
  box,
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
import {
  Fine,
  Openings,
  pitched,
  PitchedParts,
  Shadow,
  strokes,
  windows,
} from "./parts";

// Encryption: a Shanxi draft bank. Merchants carried its paper drafts from
// town to town instead of silver, and the sums on them were written in a code
// that changed, so a stolen draft told the thief nothing.
const PLINTH: Block = { u: 0.14, v: 0.14, w: 1.72, d: 0.96, h: 0.12 };
const HALL: Block = { u: 0.22, v: 0.22, z: 0.12, w: 1.56, d: 0.74, h: 0.72 };
const FRONT = HALL.v + HALL.d;
const WING: Block = { u: 0.2, v: 1.12, w: 0.5, d: 0.68, h: 0.52 };
const POSTS = [0.22, 0.6, 1.34, 1.72];
const LANTERNS = [0.78, 1.22];
const COIN = { u: 1.52, v: 1.5, z: 0.44 };

const lantern = (frame: Frame, u: number) => {
  const { x, y } = project(frame, { u, v: FRONT + 0.1, z: 0.62 });
  return `M ${x - 3.4} ${y} a 3.4 4 0 1 0 6.8 0 a 3.4 4 0 1 0 -6.8 0 Z`;
};

// A round coin standing on edge, facing the street, with its square hole.
const coin = (frame: Frame) => {
  const at = (du: number, dz: number) =>
    project(frame, { u: COIN.u + du, v: COIN.v, z: COIN.z + dz });
  return {
    face: Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2;
      return at(Math.cos(a) * 0.24, Math.sin(a) * 0.27);
    }),
    hole: [at(-0.07, -0.08), at(0.07, -0.08), at(0.07, 0.08), at(-0.07, 0.08)],
  };
};

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...PLINTH, w: 1.8, d: 1.2, h: 0 }).top,
  plinth: box(frame, PLINTH),
  hall: box(frame, HALL),
  door: opening(frame, HALL, "left", {
    at: 0.58,
    width: 0.4,
    bottom: 0,
    height: 0.46,
  }),
  leaves: strokes(frame, [
    [
      { u: 1.0, v: FRONT, z: 0.12 },
      { u: 1.0, v: FRONT, z: 0.58 },
    ],
  ]),
  lattices: windows(frame, HALL, "left", {
    ats: [0.12, 1.16],
    bottoms: [0.2],
    width: 0.28,
    height: 0.26,
  }),
  bars: strokes(
    frame,
    [0.34, 1.38].flatMap((u) => [
      ...[0.07, 0.14, 0.21].map((du) => [
        { u: u + du, v: FRONT, z: 0.32 },
        { u: u + du, v: FRONT, z: 0.58 },
      ]),
      [
        { u, v: FRONT, z: 0.45 },
        { u: u + 0.28, v: FRONT, z: 0.45 },
      ],
    ]),
  ),
  sign: opening(frame, HALL, "left", {
    at: 0.5,
    width: 0.56,
    bottom: 0.52,
    height: 0.15,
  }),
  posts: POSTS.map((u) =>
    box(frame, { u, v: 1.02, z: 0.12, w: 0.06, d: 0.06, h: 0.72 }),
  ),
  side: windows(frame, HALL, "right", {
    ats: [0.3],
    bottoms: [0.34],
    width: 0.16,
    height: 0.16,
  }),
  roof: pitched(
    frame,
    { ...HALL, d: 0.88 },
    { rise: 0.46, axis: "u", out: 0.07 },
  ),
  tiles: strokes(
    frame,
    [0.4, 0.62, 0.84, 1.06, 1.28, 1.5, 1.7].map((u) => [
      { u, v: 1.17, z: 0.89 },
      { u, v: 0.66, z: 1.35 },
    ]),
  ),
  ridge: box(frame, { u: 0.15, v: 0.63, z: 1.32, w: 1.7, d: 0.06, h: 0.07 }),
  lanterns: LANTERNS.map((u) => lantern(frame, u)).join(" "),
  steps: box(frame, { u: 0.82, v: 1.1, w: 0.36, d: 0.14, h: 0.06 }),
  wing: box(frame, WING),
  wingRoof: pitched(frame, WING, { rise: 0.26, axis: "v" }),
  wingDoor: opening(
    frame,
    WING,
    "left",
    { at: 0.15, width: 0.2, bottom: 0, height: 0.26 },
    { arch: true },
  ),
  wingWindow: windows(frame, WING, "right", {
    ats: [0.24],
    bottoms: [0.18],
    width: 0.2,
    height: 0.18,
  }),
  stand: box(frame, { u: 1.36, v: 1.44, w: 0.32, d: 0.14, h: 0.17 }),
  coin: coin(frame),
  // A draft on the clerk's table: a heading, then the sum in code.
  table: box(frame, { u: 0.92, v: 1.56, w: 0.34, d: 0.26, h: 0.2 }),
  draft: box(frame, { u: 0.96, v: 1.6, z: 0.2, w: 0.24, d: 0.18, h: 0.01 }).top,
  code: strokes(frame, [
    [
      { u: 0.99, v: 1.63, z: 0.21 },
      { u: 1.17, v: 1.63, z: 0.21 },
    ],
    [
      { u: 0.99, v: 1.7, z: 0.21 },
      { u: 1.02, v: 1.67, z: 0.21 },
      { u: 1.05, v: 1.72, z: 0.21 },
      { u: 1.08, v: 1.67, z: 0.21 },
      { u: 1.11, v: 1.72, z: 0.21 },
      { u: 1.15, v: 1.68, z: 0.21 },
    ],
  ]),
});

function DraftBank({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.plinth} fill="watch-stone" />
        <Solid faces={g.hall} fill="watch-ash" />
        <Openings all={g.side} fill="watch-iron" shade="right" />
        <Shape d={g.door} fill="watch-red" shade="left" />
        <Openings all={g.lattices} fill="watch-cream" shade="left" />
        <Fine>
          <Line d={g.leaves} />
          <Line d={g.bars} />
          <Shape d={g.sign} fill="watch-gold" shade="left" />
        </Fine>
        {g.posts.map((faces, i) => (
          <Solid key={i} faces={faces} fill="watch-red" />
        ))}
        <PitchedParts part={g.roof} fill="watch-slate" end="watch-ash" />
        <Fine>
          <Line d={g.tiles} />
        </Fine>
        <Solid faces={g.ridge} fill="watch-ash" />
        <Shape d={g.lanterns} fill="watch-lantern" />
        <Solid faces={g.steps} fill="watch-stone" />
        <Solid faces={g.wing} fill="watch-ash" />
        <Shape d={g.wingDoor} fill="watch-timber" shade="left" />
        <Openings all={g.wingWindow} fill="watch-cream" shade="right" />
        <PitchedParts part={g.wingRoof} fill="watch-slate" end="watch-ash" />
        <Solid faces={g.stand} fill="watch-timber" />
        <Shape points={g.coin.face} fill="watch-gold" shade="left" />
        <Fine>
          <Shape points={g.coin.hole} fill="watch-iron" />
          <Solid faces={g.table} fill="watch-timber" />
          <Shape points={g.draft} fill="watch-cream" />
          <Line d={g.code} />
        </Fine>
      </g>
    </>
  );
}

export const DRAFT_BANK: ArtEntry = {
  Art: DraftBank,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
