import type { WorldBuilding } from "@/lib/world";
import {
  box,
  hull,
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

// A multi-account strategy: the old merchants' wharf in Bergen. Each house is
// its own, with its own door and its own stores, so what goes wrong in one
// stays there. The rules on the board at the front bind them all.
const PAINT = ["watch-red", "watch-ochre", "watch-cream", "watch-brick"];
const WIDTH = 0.38;
const HOUSES: readonly Block[] = PAINT.map((_, i) => ({
  u: 0.14 + i * 0.45,
  v: 0.18,
  z: 0.08,
  w: WIDTH,
  d: 1.02,
  h: 0.8,
}));
const FRONT = 1.2;
const BOARD: Block = { u: 0.62, v: 1.5, z: 0.24, w: 0.62, d: 0.05, h: 0.34 };

const geometry = (frame: Frame) => {
  const boat = { u: 1.3, v: 1.74, z: 0.01, length: 0.6, beam: 0.2 };
  const mast = { u: 1.5, v: 1.84 };
  return {
    shadow: box(frame, { u: 0.14, v: 0.18, w: 1.8, d: 1.1, h: 0 }).top,
    water: box(frame, { u: 0, v: 1.66, w: 2, d: 0.34, h: 0 }).top,
    ripples: strokes(frame, [
      [
        { u: 0.16, v: 1.8, z: 0 },
        { u: 0.4, v: 1.8, z: 0 },
      ],
      [
        { u: 0.62, v: 1.9, z: 0 },
        { u: 0.92, v: 1.9, z: 0 },
      ],
    ]),
    deck: box(frame, { u: 0.06, v: 0.1, w: 1.88, d: 1.56, h: 0.08 }),
    planks: strokes(
      frame,
      [1.3, 1.42, 1.54].map((v) => [
        { u: 0.06, v, z: 0.08 },
        { u: 1.94, v, z: 0.08 },
      ]),
    ),
    piles: [0.2, 0.7, 1.2, 1.7].map((u) =>
      box(frame, { u, v: 1.64, w: 0.07, d: 0.05, h: 0.16 }),
    ),
    houses: HOUSES.map((house) => ({
      walls: box(frame, house),
      roof: pitched(frame, house, { rise: 0.42, axis: "v", out: 0.025 }),
      panes: windows(frame, house, "left", {
        ats: [0.05, 0.24],
        bottoms: [0.48],
        width: 0.09,
        height: 0.2,
      }),
      door: opening(frame, house, "left", {
        at: 0.12,
        width: 0.14,
        bottom: 0,
        height: 0.32,
      }),
      // Its own loading hatch under the gable.
      hatch: [
        [0.13, 0.93],
        [0.25, 0.93],
        [0.25, 1.12],
        [0.13, 1.12],
      ].map(([at, z]) =>
        project(frame, { u: house.u + at, v: FRONT + 0.025, z }),
      ),
    })),
    boards: strokes(
      frame,
      [0.3, 0.52, 0.74].map((z) => [
        { u: 1.87, v: 0.2, z },
        { u: 1.87, v: FRONT, z },
      ]),
    ),
    side: windows(frame, HOUSES[3], "right", {
      ats: [0.16, 0.46, 0.76],
      bottoms: [0.32],
      width: 0.13,
      height: 0.2,
    }),
    // The rules, on one board for the whole wharf.
    legs: [0.68, 1.12].map((u) =>
      box(frame, { u, v: 1.5, z: 0.08, w: 0.05, d: 0.05, h: 0.16 }),
    ),
    board: box(frame, BOARD),
    rules: strokes(
      frame,
      [0.5, 0.42, 0.34].map((z, i) => [
        { u: 0.7, v: 1.55, z },
        { u: i === 2 ? 1.0 : 1.16, v: 1.55, z },
      ]),
    ),
    crates: [
      box(frame, { u: 1.5, v: 1.34, z: 0.08, w: 0.17, d: 0.17, h: 0.16 }),
      box(frame, { u: 1.7, v: 1.38, z: 0.08, w: 0.15, d: 0.15, h: 0.14 }),
    ],
    boat: hull(frame, { ...boat, freeboard: 0.12, sheer: 0.06 }),
    mast: strokes(frame, [
      [
        { ...mast, z: 0.12 },
        { ...mast, z: 0.72 },
      ],
    ]),
    sail: [
      { ...mast, z: 0.68 },
      { ...mast, z: 0.24 },
      { u: 1.78, v: 1.84, z: 0.24 },
    ].map((point) => project(frame, point)),
  };
};

function Wharf({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape points={g.water} fill="watch-water" />
        <Solid faces={g.deck} fill="watch-timber" />
        <Fine>
          <Line d={g.ripples} />
          <Line d={g.planks} />
        </Fine>
        {g.houses.map((house, i) => (
          <g key={PAINT[i]}>
            <Solid faces={house.walls} fill={PAINT[i]} />
            <Shape d={house.door} fill="watch-iron" shade="left" />
            <Openings all={house.panes} fill="watch-glass" shade="left" />
            <PitchedParts part={house.roof} fill="watch-slate" end={PAINT[i]} />
            <g className="detail">
              <Shape points={house.hatch} fill="watch-timber" shade="left" />
            </g>
          </g>
        ))}
        <Openings all={g.side} fill="watch-glass" shade="right" />
        <Fine>
          <Line d={g.boards} />
          {g.crates.map((faces, i) => (
            <Solid key={i} faces={faces} fill="watch-gold" />
          ))}
          {g.legs.map((faces, i) => (
            <Solid key={i} faces={faces} fill="watch-iron" />
          ))}
        </Fine>
        <Solid faces={g.board} fill="watch-cream" />
        <Fine>
          <Line d={g.rules} />
          {g.piles.map((faces, i) => (
            <Solid key={i} faces={faces} fill="watch-timber" />
          ))}
        </Fine>
        <Shape d={g.boat.side} fill="watch-blue" shade="left" />
        <Shape points={g.boat.deck} fill="watch-timber" shade="top" />
        <Line d={g.mast} />
        <Shape points={g.sail} fill="watch-cream" shade="left" />
      </g>
    </>
  );
}

export const WHARF: ArtEntry = {
  Art: Wharf,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
