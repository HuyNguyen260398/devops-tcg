import type { WorldBuilding } from "@/lib/world";
import {
  ball,
  box,
  cylinder,
  hip,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  type Block,
  type Face,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  Fine,
  ledge,
  Openings,
  pitched,
  PitchedParts,
  Shadow,
  strokes,
  windows,
} from "../watch/parts";

// The Well-Architected Framework: a white New England church. Its porch
// stands on six pillars, all the same height, because a design that leaves
// one short does not stand level.
const FLOOR = 0.1;
const EAVES = 0.94;
const NAVE: Block = { u: 0.36, v: 0.14, z: FLOOR, w: 1.28, d: 1.12, h: 0.84 };
// The nave and its porch lie under one roof.
const COVERED: Block = { ...NAVE, d: 1.46 };
const RISE = 0.38;
const RIDGE = { u: 1, z: EAVES + 0.05 + RISE };
const PILLARS = [0.43, 0.658, 0.886, 1.114, 1.342, 1.57];
const PILLAR = { v: 1.51, r: 0.05, z: FLOOR, h: 0.72 };

// The steeple's stages, each narrower than the one under it.
const stage = (half: number, z: number, h: number): Block => ({
  u: RIDGE.u - half,
  v: 1.02 - half,
  z,
  w: half * 2,
  d: half * 2,
  h,
});
const TOWER = stage(0.25, 1.1, 0.72);
const BELFRY = stage(0.18, 1.9, 0.44);
const LANTERN = stage(0.12, 2.41, 0.16);
const SPIRE = 1.0;
const TIP = 2.62 + SPIRE;

// The tower comes up through the roof, so the foot of its front follows the
// two slopes and the ridge.
const tower = (frame: Frame) => {
  const { u, v, w, d } = TOWER;
  const top = (TOWER.z ?? 0) + TOWER.h;
  const foot = RIDGE.z - (RISE * (w / 2)) / (COVERED.w / 2 + 0.06);
  const front = v + d;
  const side = u + w;
  return {
    left: [
      { u, v: front, z: foot },
      { u: RIDGE.u, v: front, z: RIDGE.z },
      { u: side, v: front, z: foot },
      { u: side, v: front, z: top },
      { u, v: front, z: top },
    ].map((point) => project(frame, point)),
    right: [
      { u: side, v, z: foot },
      { u: side, v: front, z: foot },
      { u: side, v: front, z: top },
      { u: side, v, z: top },
    ].map((point) => project(frame, point)),
  };
};

// A clock face lying on one side of the tower.
const clock = (frame: Frame, face: Exclude<Face, "top">) => {
  const at = (across: number, z: number) =>
    face === "left"
      ? { u: RIDGE.u + across, v: TOWER.v + TOWER.d, z }
      : { u: TOWER.u + TOWER.w, v: 1.02 - across, z };
  const middle = 1.62;
  return {
    dial: Array.from({ length: 12 }, (_, i) => {
      const turn = (i / 12) * Math.PI * 2;
      return project(
        frame,
        at(Math.cos(turn) * 0.13, middle + Math.sin(turn) * 0.13),
      );
    }),
    hands: strokes(frame, [
      [at(0, middle + 0.09), at(0, middle), at(0.06, middle)],
    ]),
  };
};

const SHUTTERED = [0.1, 0.36, 0.62, 0.88];

const geometry = (frame: Frame) => ({
  lawn: box(frame, { u: 0.04, v: 0.04, w: 1.92, d: 1.92, h: 0 }).top,
  path: box(frame, { u: 0.84, v: 1.76, w: 0.32, d: 0.2, h: 0 }).top,
  shadow: box(frame, { u: 0.3, v: 0.12, w: 1.6, d: 1.6, h: 0 }).top,
  step: box(frame, { u: 0.26, v: 0.1, w: 1.48, d: 1.64, h: 0.05 }),
  floor: box(frame, { u: 0.31, v: 0.12, z: 0.05, w: 1.38, d: 1.53, h: 0.05 }),
  nave: box(frame, NAVE),
  doors: [0.2, 0.55, 0.9].map((at, i) =>
    opening(
      frame,
      NAVE,
      "left",
      { at, width: 0.18, bottom: 0, height: i === 1 ? 0.5 : 0.4 },
      { arch: true },
    ),
  ),
  panes: windows(
    frame,
    NAVE,
    "right",
    { ats: SHUTTERED, bottoms: [0.2], width: 0.12, height: 0.42 },
    true,
  ),
  shutters: windows(frame, NAVE, "right", {
    ats: SHUTTERED.flatMap((at) => [at - 0.055, at + 0.125]),
    bottoms: [0.2],
    width: 0.05,
    height: 0.42,
  }),
  boards: strokes(
    frame,
    [0.22, 0.8].map((z) => [
      { u: 1.64, v: NAVE.v, z },
      { u: 1.64, v: NAVE.v + NAVE.d, z },
    ]),
  ),
  pillars: PILLARS.map((u) => cylinder(frame, { ...PILLAR, u }).body),
  feet: PILLARS.map((u) =>
    box(frame, { u: u - 0.06, v: 1.45, z: FLOOR, w: 0.12, d: 0.12, h: 0.04 }),
  ),
  beam: box(frame, { u: 0.36, v: 1.26, z: 0.82, w: 1.28, d: 0.34, h: 0.12 }),
  roof: pitched(frame, COVERED, { rise: RISE, axis: "v" }),
  tower: tower(frame),
  clocks: [clock(frame, "left"), clock(frame, "right")],
  towerCap: ledge(frame, TOWER, { out: 0.04, h: 0.08 }),
  belfry: box(frame, BELFRY),
  louvres: (["left", "right"] as const).map((face) =>
    opening(
      frame,
      BELFRY,
      face,
      { at: 0.1, width: 0.16, bottom: 0.08, height: 0.22 },
      { arch: true },
    ),
  ),
  belfryCap: ledge(frame, BELFRY, { out: 0.04, h: 0.07 }),
  lantern: box(frame, LANTERN),
  lanternCap: ledge(frame, LANTERN, { out: 0.03, h: 0.05 }),
  spire: hip(frame, { ...stage(0.13, 2.62, 0) }, SPIRE),
  rod: strokes(frame, [
    [
      { u: 1, v: 1.02, z: TIP - 0.04 },
      { u: 1, v: 1.02, z: TIP + 0.3 },
    ],
  ]),
  // A gilded arrow turned to the wind.
  vane: [
    [0.85, 0.16],
    [1.08, 0.16],
    [1.08, 0.1],
    [1.18, 0.185],
    [1.08, 0.27],
    [1.08, 0.21],
    [0.85, 0.21],
  ].map(([u, up]) => project(frame, { u, v: 1.02, z: TIP + up })),
  trunk: box(frame, { u: 1.78, v: 0.3, w: 0.06, d: 0.06, h: 0.42 }),
  crown: ball(frame, { u: 1.8, v: 0.33, z: 0.58, r: 0.17 }),
  fences: [
    [0.1, 0.74],
    [1.26, 1.9],
  ].map(([from, to]) =>
    strokes(frame, [
      [
        { u: from, v: 1.92, z: 0.13 },
        { u: to, v: 1.92, z: 0.13 },
      ],
      ...Array.from({ length: 6 }, (_, i) => {
        const u = from + ((to - from) * i) / 5;
        return [
          { u, v: 1.92, z: 0 },
          { u, v: 1.92, z: 0.2 },
        ];
      }),
    ]),
  ),
});

function Church({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shape points={g.lawn} fill="cornerstone-lawn" />
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape points={g.path} fill="cornerstone-stone" />
        <Solid faces={g.step} fill="cornerstone-stone" />
        <Solid faces={g.floor} fill="cornerstone-stone" />
        <Solid faces={g.nave} fill="cornerstone-white" />
        <Openings all={g.doors} fill="cornerstone-shutter" shade="left" />
        <Fine>
          <Line d={g.boards} />
          <Openings all={g.shutters} fill="cornerstone-shutter" shade="right" />
        </Fine>
        <Openings all={g.panes} fill="cornerstone-glass" shade="right" />
        {g.pillars.map((body, i) => (
          <g key={PILLARS[i]}>
            <Shape d={body} fill="cornerstone-white" />
            <Fine>
              <Solid faces={g.feet[i]} fill="cornerstone-white" />
            </Fine>
          </g>
        ))}
        <Solid faces={g.beam} fill="cornerstone-white" />
        <PitchedParts
          part={g.roof}
          fill="cornerstone-slate"
          end="cornerstone-white"
        />
        <Shape points={g.tower.left} fill="cornerstone-white" shade="left" />
        <Shape points={g.tower.right} fill="cornerstone-white" shade="right" />
        <Solid faces={g.towerCap} fill="cornerstone-white" />
        <Solid faces={g.belfry} fill="cornerstone-white" />
        <Shape d={g.louvres[0]} fill="cornerstone-louvre" shade="left" />
        <Shape d={g.louvres[1]} fill="cornerstone-louvre" shade="right" />
        <Solid faces={g.belfryCap} fill="cornerstone-white" />
        <Solid faces={g.lantern} fill="cornerstone-white" />
        <Solid faces={g.lanternCap} fill="cornerstone-white" />
        <Shape points={g.spire[2]} fill="cornerstone-white" shade="left" />
        <Shape points={g.spire[3]} fill="cornerstone-white" shade="right" />
        <Line d={g.rod} />
        <Fine>
          {g.clocks.map(({ dial, hands }, i) => (
            <g key={i}>
              <Shape
                points={dial}
                fill="cornerstone-gold"
                shade={i ? "right" : "left"}
              />
              <Line d={hands} />
            </g>
          ))}
          <Shape points={g.vane} fill="cornerstone-gold" />
          <Solid faces={g.trunk} fill="cornerstone-bark" />
          <Shape d={g.crown} fill="cornerstone-maple" />
          {g.fences.map((d) => (
            <Line key={d} d={d} />
          ))}
        </Fine>
      </g>
    </>
  );
}

export const CHURCH: ArtEntry = {
  Art: Church,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
