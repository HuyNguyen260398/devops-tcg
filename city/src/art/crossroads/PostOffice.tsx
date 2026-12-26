import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  dome,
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
  dial,
  Fine,
  hands,
  ledge,
  Openings,
  Shadow,
  strokes,
  windows,
} from "./parts";

// Regions, zones and edge locations: Saigon's yellow post office. One office
// is three halls that stand apart, so a fire in one closes one. The postboxes
// out on the pavement are the edge: most people never walk further than that.
const WINGS: readonly Block[] = [
  { u: 0.1, v: 0.24, w: 0.5, d: 0.92, h: 0.7 },
  { u: 1.4, v: 0.24, w: 0.5, d: 0.92, h: 0.7 },
];
const HALL: Block = { u: 0.67, v: 0.16, w: 0.66, d: 1.14, h: 0.86 };
const FRONT = HALL.v + HALL.d;
const EAVES = HALL.h + 0.07;
const RISE = 0.42;
const MIDDLE = HALL.u + HALL.w / 2;
const ARC = 12;
const BOXES = [
  { u: 0.3, v: 1.76 },
  { u: 1.0, v: 1.84 },
  { u: 1.7, v: 1.6 },
];

// A point on the round roof, `turn` from its near eave over to its far one.
const onRoof = (turn: number, v: number): Point3 => ({
  u: MIDDLE + (HALL.w / 2 + 0.04) * Math.cos(turn),
  v,
  z: EAVES + RISE * Math.sin(turn),
});

const wing = (frame: Frame, block: Block) => ({
  walls: box(frame, block),
  base: box(frame, {
    ...block,
    u: block.u - 0.02,
    v: block.v - 0.02,
    w: block.w + 0.04,
    d: block.d + 0.04,
    h: 0.09,
  }),
  shutters: windows(
    frame,
    block,
    "left",
    { ats: [0.05, 0.28], bottoms: [0.18], width: 0.17, height: 0.3 },
    true,
  ),
  panes: windows(
    frame,
    block,
    "left",
    { ats: [0.09, 0.32], bottoms: [0.18], width: 0.09, height: 0.3 },
    true,
  ),
  cornice: ledge(frame, block, { out: 0.04, h: 0.07 }),
  roof: hip(
    frame,
    {
      ...block,
      u: block.u - 0.01,
      v: block.v - 0.01,
      z: 0.77,
      w: block.w + 0.02,
      d: block.d + 0.02,
      h: 0,
    },
    0.3,
  ),
});

const geometry = (frame: Frame) => {
  const front = Array.from({ length: ARC + 1 }, (_, i) =>
    project(frame, onRoof((Math.PI * i) / ARC, FRONT + 0.02)),
  );
  const clock = { u: MIDDLE, v: FRONT + 0.02, z: EAVES + 0.17 };
  return {
    shadow: box(frame, { u: 0.08, v: 0.16, w: 1.86, d: 1.24, h: 0 }).top,
    square: box(frame, { u: 0.06, v: 1.3, w: 1.88, d: 0.64, h: 0 }).top,
    routes: strokes(
      frame,
      BOXES.map(({ u, v }) => [
        { u: MIDDLE, v: FRONT + 0.16, z: 0 },
        { u, v, z: 0 },
      ]),
    ),
    wings: WINGS.map((block) => wing(frame, block)),
    side: [
      windows(
        frame,
        WINGS[1],
        "right",
        { ats: [0.08, 0.36, 0.64], bottoms: [0.18], width: 0.2, height: 0.3 },
        true,
      ),
      windows(
        frame,
        WINGS[1],
        "right",
        { ats: [0.13, 0.41, 0.69], bottoms: [0.18], width: 0.1, height: 0.3 },
        true,
      ),
    ],
    hall: box(frame, HALL),
    pilasters: windows(frame, HALL, "left", {
      ats: [0.02, 0.17, 0.44, 0.59],
      bottoms: [0.05],
      width: 0.05,
      height: 0.78,
    }),
    door: opening(
      frame,
      HALL,
      "left",
      { at: 0.24, width: 0.18, bottom: 0.05, height: 0.4 },
      { arch: true },
    ),
    hallLedge: ledge(frame, HALL, { out: 0.04, h: 0.07 }),
    // The near half of the round roof, in strips from the crown to the eave.
    vault: [3, 2, 1, 0].map((i) =>
      (
        [
          [i, HALL.v],
          [i + 1, HALL.v],
          [i + 1, FRONT + 0.02],
          [i, FRONT + 0.02],
        ] as const
      ).map(([step, v]) => project(frame, onRoof((Math.PI * step) / 8, v))),
    ),
    front,
    clock: dial(frame, clock, "left", 0.13),
    hands: hands(frame, clock, "left", 0.13),
    steps: [0.16, 0.08].map((d, i) =>
      box(frame, { u: 0.84, v: FRONT, w: 0.32, d, h: 0.03 * (i + 1) }),
    ),
    boxes: BOXES.map((place) => ({
      post: cylinder(frame, { ...place, z: 0, r: 0.065, h: 0.24 }),
      cap: dome(frame, { ...place, z: 0.24, r: 0.08, rise: 0.09 }),
      slot: strokes(frame, [
        [
          { u: place.u - 0.02, v: place.v + 0.065, z: 0.19 },
          { u: place.u + 0.04, v: place.v + 0.065, z: 0.19 },
        ],
      ]),
    })),
  };
};

function PostOffice({ building }: ArtProps) {
  const g = geometry(plotFrame(building));
  const hall = (
    <g key="hall">
      <Solid faces={g.hall} fill="crossroads-yellow" />
      <Openings all={g.pilasters} fill="crossroads-cream" shade="left" />
      <Shape d={g.door} fill="crossroads-shutter" shade="left" />
      <Solid faces={g.hallLedge} fill="crossroads-cream" />
      <g className="crossroads-fine">
        {g.vault.map((points, i) => (
          <Shape
            key={i}
            points={points}
            fill="crossroads-tile"
            shade={i < 2 ? "top" : "right"}
          />
        ))}
      </g>
      <Shape points={g.front} fill="crossroads-yellow" shade="left" />
      <Fine>
        <Shape points={g.clock} fill="crossroads-white" shade="left" />
        <Line d={g.hands} />
        {g.steps.map((faces, i) => (
          <Solid key={i} faces={faces} fill="crossroads-stone" />
        ))}
      </Fine>
    </g>
  );

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape points={g.square} fill="crossroads-paving" />
        <Fine>
          <Line d={g.routes} className="crossroads-route" />
        </Fine>
        {g.wings.map((part, i) => (
          <g key={i}>
            {i === 1 ? hall : null}
            <Solid faces={part.walls} fill="crossroads-yellow" />
            <Course faces={part.base} fill="crossroads-stone" />
            <Openings
              all={part.shutters}
              fill="crossroads-shutter"
              shade="left"
            />
            <Openings all={part.panes} fill="crossroads-glass" shade="left" />
            {i === 1 ? (
              <>
                <Openings
                  all={g.side[0]}
                  fill="crossroads-shutter"
                  shade="right"
                />
                <Openings
                  all={g.side[1]}
                  fill="crossroads-glass"
                  shade="right"
                />
              </>
            ) : null}
            <Solid faces={part.cornice} fill="crossroads-cream" />
            <Shape points={part.roof[2]} fill="crossroads-tile" shade="left" />
            <Shape points={part.roof[3]} fill="crossroads-tile" shade="right" />
          </g>
        ))}
        {g.boxes.map(({ post, cap, slot }, i) => (
          <g key={i}>
            <Shape d={post.body} fill="crossroads-red" shade="left" />
            <Shape d={cap} fill="crossroads-red" shade="top" />
            <Fine>
              <Line d={slot} />
            </Fine>
          </g>
        ))}
      </g>
    </>
  );
}

export const POST_OFFICE: ArtEntry = {
  Art: PostOffice,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
