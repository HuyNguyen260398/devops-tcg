import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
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
import {
  Course,
  Fine,
  ledge,
  Openings,
  pitched,
  PitchedParts,
  Shadow,
  strokes,
  windows,
} from "./parts";

// Secrets management: a Lisbon locksmith's behind a front of blue tiles. No
// key is left under a mat: you ask at the counter, your name goes in the book,
// and the locks are changed before a lost key can matter.
const SHOP: Block = { u: 0.74, v: 0.28, w: 0.96, d: 0.84, h: 1.42 };
const NEXT: Block = { u: 0.16, v: 0.34, w: 0.58, d: 0.76, h: 0.92 };
const FRONT = SHOP.v + SHOP.d;
const BALCONY: Block = {
  u: 0.86,
  v: FRONT,
  z: 0.62,
  w: 0.72,
  d: 0.13,
  h: 0.04,
};
const RAIL = [0.86, 0.98, 1.1, 1.22, 1.34, 1.46, 1.58];

const TALL = { ats: [0.2, 0.56], bottoms: [0.68], width: 0.2, height: 0.42 };

// The blue tiles: a net of diamonds up the front, cut away round the tall
// windows. In 3D the net and the glass lie on the same wall, so one drawn
// across the other would show through it.
const tiling = (frame: Frame, low: number, high: number) => {
  const step = 0.16;
  const rows = Math.round((high - low) / step);
  const onGlass = (at: number, z: number) =>
    z < 1.24 && TALL.ats.some((left) => at > left - 0.02 && at < left + 0.22);
  const lines = [];
  for (let r = 0; r < rows; r += 1) {
    for (let i = 0; i < 12; i += 1) {
      // Each half-diamond in four short strokes.
      for (let part = 0; part < 4; part += 1) {
        const point = (t: number) => ({
          at: (Math.floor(i / 2) + (i % 2 ? 1 - t : t)) * step,
          z: low + (r + t) * step,
        });
        const [a, b] = [point(part / 4), point((part + 1) / 4)];
        if (onGlass((a.at + b.at) / 2, (a.z + b.z) / 2)) continue;
        lines.push(
          [a, b].map(({ at, z }) => ({ u: SHOP.u + at, v: FRONT, z })),
        );
      }
    }
  }
  return strokes(frame, lines);
};

// The shop's sign: a key as tall as a storey, on the side wall.
const sign = (frame: Frame) => {
  const u = SHOP.u + SHOP.w;
  const at = (v: number, z: number) => project(frame, { u, v, z });
  const ring = (r: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return at(0.7 + Math.cos(a) * r, 1.14 + Math.sin(a) * r);
    });
  return {
    shank: [
      [0.67, 1.0],
      [0.73, 1.0],
      [0.73, 0.68],
      [0.87, 0.68],
      [0.87, 0.6],
      [0.78, 0.6],
      [0.78, 0.55],
      [0.87, 0.55],
      [0.87, 0.47],
      [0.67, 0.47],
    ].map(([v, z]) => at(v, z)),
    bow: ring(0.17),
    eye: ring(0.08),
  };
};

const geometry = (frame: Frame) => {
  const wheel = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return project(frame, {
      u: 1.2 + Math.cos(a) * 0.12,
      v: 1.72,
      z: 0.32 + Math.sin(a) * 0.13,
    });
  });
  return {
    shadow: box(frame, { u: 0.16, v: 0.28, w: 1.64, d: 0.98, h: 0 }).top,
    next: box(frame, NEXT),
    nextRoof: pitched(frame, NEXT, { rise: 0.26, axis: "u", out: 0.04 }),
    nextDoor: opening(
      frame,
      NEXT,
      "left",
      { at: 0.08, width: 0.16, bottom: 0, height: 0.32 },
      { arch: true },
    ),
    nextWindows: [
      ...windows(frame, NEXT, "left", {
        ats: [0.34],
        bottoms: [0.14, 0.58],
        width: 0.14,
        height: 0.22,
      }),
      ...windows(frame, NEXT, "left", {
        ats: [0.09],
        bottoms: [0.58],
        width: 0.14,
        height: 0.22,
      }),
    ],
    shop: box(frame, SHOP),
    tiles: tiling(frame, 0.62, 1.42),
    skirt: box(frame, { ...SHOP, u: 0.73, v: 0.27, w: 0.98, d: 0.86, h: 0.08 }),
    door: opening(
      frame,
      SHOP,
      "left",
      { at: 0.1, width: 0.2, bottom: 0.08, height: 0.36 },
      { arch: true },
    ),
    counter: opening(frame, SHOP, "left", {
      at: 0.42,
      width: 0.44,
      bottom: 0.16,
      height: 0.32,
    }),
    // Keys hanging in the window, every one with a tag.
    stock: strokes(
      frame,
      [0.48, 0.58, 0.68, 0.78].flatMap((at) => [
        [
          { u: SHOP.u + at, v: FRONT, z: 0.44 },
          { u: SHOP.u + at, v: FRONT, z: 0.3 },
          { u: SHOP.u + at + 0.04, v: FRONT, z: 0.3 },
        ],
      ]),
    ),
    tall: windows(frame, SHOP, "left", TALL, true),
    side: windows(frame, SHOP, "right", {
      ats: [0.1],
      bottoms: [0.18, 0.86],
      width: 0.15,
      height: 0.26,
    }),
    sign: sign(frame),
    balcony: box(frame, BALCONY),
    rail: strokes(frame, [
      [
        { u: 0.86, v: 1.25, z: 0.86 },
        { u: 1.58, v: 1.25, z: 0.86 },
        { u: 1.58, v: FRONT, z: 0.86 },
      ],
      ...RAIL.map((u) => [
        { u, v: 1.25, z: 0.66 },
        { u, v: 1.25, z: 0.86 },
      ]),
    ]),
    cornice: ledge(frame, SHOP, { out: 0.05, h: 0.08 }),
    roof: hip(
      frame,
      { u: 0.69, v: 0.23, z: 1.5, w: 1.06, d: 0.94, h: 0 },
      0.36,
    ),
    // The bench outside, where a new key is being cut, and the book.
    bench: box(frame, { u: 1.0, v: 1.54, w: 0.5, d: 0.2, h: 0.19 }),
    wheel,
    hub: wheel.map(({ x, y }) => ({
      x: x * 0.25 + wheel[0].x * 0.375 + wheel[8].x * 0.375,
      y: y * 0.25 + wheel[0].y * 0.375 + wheel[8].y * 0.375,
    })),
    lectern: box(frame, { u: 0.5, v: 1.56, w: 0.18, d: 0.16, h: 0.3 }),
    book: box(frame, { u: 0.47, v: 1.54, z: 0.3, w: 0.24, d: 0.2, h: 0.03 }),
    entries: strokes(
      frame,
      [1.6, 1.65, 1.7].map((v) => [
        { u: 0.5, v, z: 0.33 },
        { u: 0.66, v, z: 0.33 },
      ]),
    ),
    // Last month's locks, in a barrel for scrap.
    barrel: cylinder(frame, { u: 1.74, v: 1.4, z: 0, r: 0.1, h: 0.24 }),
  };
};

function Locksmith({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.next} fill="watch-ochre" />
        <Shape d={g.nextDoor} fill="watch-red" shade="left" />
        <Openings all={g.nextWindows} fill="watch-glass" shade="left" />
        <PitchedParts part={g.nextRoof} fill="watch-tile" end="watch-ochre" />
        <Solid faces={g.shop} fill="watch-cream" />
        <g className="detail">
          <Line d={g.tiles} className="watch-azulejo" />
        </g>
        <Course faces={g.skirt} fill="watch-stone" />
        <Shape d={g.door} fill="watch-green" shade="left" />
        <Shape d={g.counter} fill="watch-iron" shade="left" />
        <Fine>
          <Line d={g.stock} className="watch-key" />
        </Fine>
        <Openings all={g.tall} fill="watch-green" shade="left" />
        <Openings all={g.side} fill="watch-glass" shade="right" />
        <Shape points={g.sign.shank} fill="watch-gold" shade="right" />
        <Shape points={g.sign.bow} fill="watch-gold" shade="right" />
        <Shape points={g.sign.eye} fill="watch-cream" shade="right" />
        <Solid faces={g.balcony} fill="watch-stone" />
        <Fine>
          <Line d={g.rail} />
        </Fine>
        <Solid faces={g.cornice} fill="watch-stone" />
        {g.roof.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="watch-tile"
            shade={i === 2 ? "left" : i === 3 ? "right" : "top"}
          />
        ))}
        <Shape d={g.barrel.body} fill="watch-timber" shade="right" />
        <Shape d={g.barrel.top} fill="watch-slate" shade="top" />
        <Fine>
          <Solid faces={g.lectern} fill="watch-timber" />
          <Solid faces={g.book} fill="watch-cream" />
          <Line d={g.entries} />
          <Solid faces={g.bench} fill="watch-timber" />
          <Shape points={g.wheel} fill="watch-slate" shade="left" />
          <Shape points={g.hub} fill="watch-gold" />
        </Fine>
      </g>
    </>
  );
}

export const LOCKSMITH: ArtEntry = {
  Art: Locksmith,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
