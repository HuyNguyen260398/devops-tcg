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
  type Point3,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  Course,
  Fine,
  ledge,
  Openings,
  Shadow,
  strokes,
  windows,
} from "./parts";

// DNS routing and failover: Stockholm's telephone tower, where every line in
// the city met. You ask the exchange for a name, and it puts you through to a
// line that answers: green lamp, not red.
const HOUSE: Block = { u: 0.2, v: 0.2, w: 1.12, d: 1.12, h: 0.8 };
const ROOF = 0.9;
const TOP = 2.34;
// The frame's four posts, back to front.
const LOW = 0.36;
const HIGH = 1.08;
const POST = 0.08;
const POSTS = [
  { u: LOW, v: LOW },
  { u: HIGH, v: LOW },
  { u: LOW, v: HIGH },
  { u: HIGH, v: HIGH },
];
const BEAMS = [1.36, 1.84];
// Two lines out of the tower: one is down, the other rings.
const LINES = [
  { u: 0.5, v: 1.78, lamp: "crossroads-red" },
  { u: 1.76, v: 0.6, lamp: "crossroads-lamp" },
] as const;

// A wire sags between its two ends.
const wire = (from: Point3, to: Point3): Point3[] =>
  Array.from({ length: 6 }, (_, i) => {
    const t = i / 5;
    return {
      u: from.u + (to.u - from.u) * t,
      v: from.v + (to.v - from.v) * t,
      z: from.z + (to.z - from.z) * t - 0.5 * t * (1 - t),
    };
  });

const geometry = (frame: Frame) => {
  const far = HIGH + POST;
  // The braces of one side of the frame, crossed between its beams.
  const crossed = (at: (along: number, z: number) => Point3) =>
    strokes(
      frame,
      [ROOF, ...BEAMS].flatMap((z, i) => {
        const up = [...BEAMS, TOP][i];
        return [
          [at(LOW, z), at(far, up)],
          [at(far, z), at(LOW, up)],
        ];
      }),
    );
  return {
    shadow: box(frame, { ...HOUSE, w: 1.34, d: 1.34, h: 0 }).top,
    house: box(frame, HOUSE),
    base: box(frame, { ...HOUSE, u: 0.18, v: 0.18, w: 1.16, d: 1.16, h: 0.12 }),
    cornice: ledge(frame, HOUSE, { out: 0.05, h: 0.1 }),
    left: windows(
      frame,
      HOUSE,
      "left",
      { ats: [0.1, 0.34, 0.86], bottoms: [0.24], width: 0.15, height: 0.34 },
      true,
    ),
    right: windows(
      frame,
      HOUSE,
      "right",
      {
        ats: [0.1, 0.36, 0.62, 0.88],
        bottoms: [0.24],
        width: 0.15,
        height: 0.34,
      },
      true,
    ),
    door: opening(
      frame,
      HOUSE,
      "left",
      { at: 0.59, width: 0.19, bottom: 0, height: 0.46 },
      { arch: true },
    ),
    back: [
      crossed((v, z) => ({ u: LOW, v, z })),
      crossed((u, z) => ({ u, v: LOW, z })),
    ],
    front: [
      crossed((u, z) => ({ u, v: far, z })),
      crossed((v, z) => ({ u: far, v, z })),
    ],
    posts: POSTS.map((place) =>
      box(frame, { ...place, z: ROOF, w: POST, d: POST, h: TOP - ROOF }),
    ),
    beams: BEAMS.map((z) =>
      box(frame, { u: LOW, v: LOW, z, w: far - LOW, d: far - LOW, h: 0.05 }),
    ),
    deck: box(frame, {
      u: LOW - 0.05,
      v: LOW - 0.05,
      z: TOP,
      w: far - LOW + 0.1,
      d: far - LOW + 0.1,
      h: 0.1,
    }),
    // The insulators: a row of pegs round the deck, one for every line.
    pegs: strokes(frame, [
      ...Array.from({ length: 9 }, (_, i) => LOW + 0.02 + i * 0.095).flatMap(
        (at) => [
          [
            { u: at, v: far + 0.05, z: TOP + 0.02 },
            { u: at, v: far + 0.05, z: TOP + 0.09 },
          ],
          [
            { u: far + 0.05, v: at, z: TOP + 0.02 },
            { u: far + 0.05, v: at, z: TOP + 0.09 },
          ],
        ],
      ),
    ]),
    turrets: POSTS.map(({ u, v }) => {
      const block = {
        u: u - 0.03,
        v: v - 0.03,
        z: TOP + 0.1,
        w: 0.14,
        d: 0.14,
        h: 0.2,
      };
      return {
        walls: box(frame, block),
        spire: hip(
          frame,
          {
            ...block,
            u: u - 0.05,
            v: v - 0.05,
            z: TOP + 0.3,
            w: 0.18,
            d: 0.18,
            h: 0,
          },
          0.34,
        ),
      };
    }),
    wires: LINES.map(({ u, v }, i) =>
      strokes(
        frame,
        [0, 1, 2, 3].map((n) => {
          const across = (n - 1.5) * 0.07;
          return i === 0
            ? wire(
                { u: 0.6 + across * 2, v: far + 0.05, z: TOP + 0.06 },
                { u: u + across, v, z: 0.94 },
              )
            : wire(
                { u: far + 0.05, v: 0.6 + across * 2, z: TOP + 0.06 },
                { u, v: v + across, z: 0.94 },
              );
        }),
      ),
    ),
    poles: LINES.map(({ u, v }, i) => ({
      pole: box(frame, { u: u - 0.03, v: v - 0.03, w: 0.06, d: 0.06, h: 0.98 }),
      arm: box(
        frame,
        i === 0
          ? { u: u - 0.15, v: v - 0.02, z: 0.86, w: 0.3, d: 0.05, h: 0.05 }
          : { u: u - 0.02, v: v - 0.15, z: 0.86, w: 0.05, d: 0.3, h: 0.05 },
      ),
      lamp: box(frame, {
        u: u - 0.06,
        v: v - 0.06,
        z: 0.98,
        w: 0.12,
        d: 0.12,
        h: 0.13,
      }),
    })),
  };
};

function PhoneTower({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.house} fill="crossroads-ochre" />
        <Course faces={g.base} fill="crossroads-stone" />
        <Openings all={g.left} fill="crossroads-glass" shade="left" />
        <Openings all={g.right} fill="crossroads-glass" shade="right" />
        <Shape d={g.door} fill="crossroads-timber" shade="left" />
        <Solid
          faces={g.cornice}
          fill="crossroads-cream"
          top="crossroads-slate"
        />
        {g.back.map((d) => (
          <Line key={d} d={d} className="crossroads-brace" />
        ))}
        {g.posts.slice(0, 3).map((faces, i) => (
          <Solid key={i} faces={faces} fill="crossroads-iron" />
        ))}
        {g.front.map((d) => (
          <Line key={d} d={d} className="crossroads-brace" />
        ))}
        {g.beams.map((faces, i) => (
          <Course key={i} faces={faces} fill="crossroads-iron" />
        ))}
        <Solid faces={g.posts[3]} fill="crossroads-iron" />
        <Solid faces={g.deck} fill="crossroads-iron" />
        {g.turrets.map(({ walls, spire }, i) => (
          <g key={i} className="crossroads-fine">
            <Solid faces={walls} fill="crossroads-cream" />
            <Shape points={spire[2]} fill="crossroads-copper" shade="left" />
            <Shape points={spire[3]} fill="crossroads-copper" shade="right" />
          </g>
        ))}
        <Fine>
          <Line d={g.pegs} />
          {g.wires.map((d) => (
            <Line key={d} d={d} className="crossroads-wire" />
          ))}
        </Fine>
        {g.poles.map(({ pole, arm, lamp }, i) => (
          <g key={i}>
            <Solid faces={pole} fill="crossroads-timber" />
            <Fine>
              <Solid faces={arm} fill="crossroads-timber" />
            </Fine>
            <Solid faces={lamp} fill={LINES[i].lamp} />
          </g>
        ))}
      </g>
    </>
  );
}

export const PHONE_TOWER: ArtEntry = {
  Art: PhoneTower,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
