import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  dome,
  onCylinder,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  taper,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { dial, Fine, hands, Shadow, strokes } from "./parts";

// Pay-as-you-go trade-offs: Arne Jacobsen's white petrol station near
// Copenhagen, with its round canopy. The dial counts what you pump and that is
// what you pay. A second pump stands ready under its cover, and it costs money
// every day it is not used.
const SHOP: Block = { u: 0.12, v: 0.14, w: 1.24, d: 0.6, h: 0.62 };
const WALL: Block = { u: 1.36, v: 0.14, w: 0.42, d: 0.6, h: 0.98 };
const FRONT = SHOP.v + SHOP.d;
const CANOPY = { u: 0.8, v: 1.2 };
const ISLAND: Block = { u: 0.42, v: 1.4, w: 1.3, d: 0.32, h: 0.05 };
const PUMP = 0.5;
const SPARE = { u: 1.52, v: 1.55 };
const METER = { u: 0.24, v: 1.8 };

const pump = (frame: Frame, u: number) => ({
  body: box(frame, { u, v: 1.48, z: 0.05, w: 0.18, d: 0.16, h: 0.38 }),
  head: box(frame, { u: u + 0.02, v: 1.5, z: 0.43, w: 0.14, d: 0.12, h: 0.12 }),
  face: opening(
    frame,
    { u, v: 1.48, z: 0.05, w: 0.18, d: 0.16, h: 0.38 },
    "left",
    { at: 0.04, width: 0.1, bottom: 0.22, height: 0.1 },
  ),
  hose: strokes(frame, [
    [
      { u: u + 0.18, v: 1.56, z: 0.36 },
      { u: u + 0.27, v: 1.58, z: 0.28 },
      { u: u + 0.27, v: 1.6, z: 0.14 },
      { u: u + 0.18, v: 1.6, z: 0.18 },
    ],
  ]),
});

const geometry = (frame: Frame) => {
  const clock = { u: WALL.u + 0.21, v: FRONT, z: 0.76 };
  const reading = { u: METER.u, v: METER.v + 0.05, z: 0.86 };
  return {
    apron: box(frame, { u: 0.06, v: 0.74, w: 1.88, d: 1.2, h: 0 }).top,
    shadow: box(frame, { u: 0.12, v: 0.14, w: 1.78, d: 0.72, h: 0 }).top,
    under: box(frame, { u: 0.42, v: 0.84, w: 0.8, d: 0.76, h: 0 }).top,
    shop: box(frame, SHOP),
    roof: box(frame, {
      ...SHOP,
      u: 0.09,
      v: 0.11,
      z: 0.62,
      w: 1.27,
      d: 0.68,
      h: 0.07,
    }),
    wall: box(frame, WALL),
    // White tiles, in one stroke for each face.
    tiles: strokes(frame, [
      ...[0.2, 0.4, 0.6, 0.8].flatMap((z) => [
        [
          { u: WALL.u, v: FRONT, z },
          { u: WALL.u + WALL.w, v: FRONT, z },
          { u: WALL.u + WALL.w, v: WALL.v, z },
        ],
      ]),
      ...[0.34, 0.54].map((v) => [
        { u: WALL.u + WALL.w, v, z: 0 },
        { u: WALL.u + WALL.w, v, z: 0.98 },
      ]),
    ]),
    glass: opening(frame, SHOP, "left", {
      at: 0.08,
      width: 0.76,
      bottom: 0.18,
      height: 0.34,
    }),
    bars: strokes(
      frame,
      [0.39, 0.58, 0.77].map((u) => [
        { u, v: FRONT, z: 0.18 },
        { u, v: FRONT, z: 0.52 },
      ]),
    ),
    door: opening(frame, SHOP, "left", {
      at: 0.93,
      width: 0.2,
      bottom: 0,
      height: 0.52,
    }),
    clock: dial(frame, clock, "left", 0.14),
    hands: hands(frame, clock, "left", 0.14),
    island: box(frame, ISLAND),
    pump: pump(frame, PUMP),
    // The spare pump is under a dust sheet, tied at the foot.
    cover: taper(frame, { ...SPARE, z: 0.05, r: 0.14, h: 0.52, top: 0.09 }),
    hood: dome(frame, { ...SPARE, z: 0.57, r: 0.09, rise: 0.09 }),
    tie: strokes(frame, [
      [1.0, 0.75, 0.5, 0.25, 0].map((t) => ({
        u: SPARE.u + 0.13 * Math.cos(Math.PI * (t - 0.25)),
        v: SPARE.v + 0.13 * Math.sin(Math.PI * (t - 0.25)),
        z: 0.18,
      })),
    ]),
    column: cylinder(frame, { ...CANOPY, z: 0, r: 0.09, h: 0.9 }),
    throat: taper(frame, { ...CANOPY, z: 0.72, r: 0.09, h: 0.2, top: 0.24 }),
    canopy: cylinder(frame, { ...CANOPY, z: 0.92, r: 0.56, h: 0.1 }),
    rim: (() => {
      const at = Array.from({ length: 13 }, (_, i) =>
        onCylinder(
          frame,
          { ...CANOPY, z: 0.92, r: 0.56 },
          (Math.PI * i) / 12,
          0.05,
        ),
      );
      return `M ${at.map(({ x, y }) => `${x} ${y}`).join(" L ")}`;
    })(),
    // The canopy is round, so this tells the label how high it goes.
    peak: [project(frame, { ...CANOPY, z: 1.3 })],
    meterPost: box(frame, {
      u: METER.u - 0.03,
      v: METER.v - 0.03,
      w: 0.06,
      d: 0.06,
      h: 0.62,
    }),
    meter: box(frame, {
      u: METER.u - 0.18,
      v: METER.v - 0.05,
      z: 0.62,
      w: 0.36,
      d: 0.1,
      h: 0.48,
    }),
    reading: dial(frame, reading, "left", 0.15),
    needle: strokes(frame, [
      [reading, { ...reading, u: reading.u + 0.09, z: reading.z + 0.08 }],
    ]),
  };
};

function PetrolStation({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape points={g.apron} fill="crossroads-paving" />
        <Shadow points={g.under} />
        <Solid faces={g.shop} fill="crossroads-white" />
        <Shape d={g.glass} fill="crossroads-glass" shade="left" />
        <Shape d={g.door} fill="crossroads-glass" shade="left" />
        <Fine>
          <Line d={g.bars} />
        </Fine>
        <Solid faces={g.roof} fill="crossroads-white" />
        <Solid faces={g.wall} fill="crossroads-white" />
        <Fine>
          <Line d={g.tiles} className="crossroads-tiles" />
          <Shape points={g.clock} fill="crossroads-red" shade="left" />
          <Line d={g.hands} />
        </Fine>
        <Shape d={g.column.body} fill="crossroads-white" shade="left" />
        <Solid faces={g.island} fill="crossroads-stone" />
        <Solid faces={g.pump.body} fill="crossroads-red" />
        <Fine>
          <Solid faces={g.pump.head} fill="crossroads-white" />
          <Shape d={g.pump.face} fill="crossroads-white" shade="left" />
          <Line d={g.pump.hose} className="crossroads-hose" />
        </Fine>
        <Shape d={g.cover} fill="crossroads-sheet" shade="left" />
        <Shape d={g.hood} fill="crossroads-sheet" shade="top" />
        <Fine>
          <Line d={g.tie} />
        </Fine>
        <Shape d={g.throat} fill="crossroads-white" shade="right" />
        <Shape d={g.canopy.body} fill="crossroads-white" shade="left" />
        <Shape d={g.canopy.top} fill="crossroads-white" shade="top" />
        <Fine>
          <Line d={g.rim} className="crossroads-rim" />
        </Fine>
        <Solid faces={g.meterPost} fill="crossroads-iron" />
        <Solid faces={g.meter} fill="crossroads-red" />
        <Fine>
          <Shape points={g.reading} fill="crossroads-white" shade="left" />
          <Line d={g.needle} />
        </Fine>
      </g>
    </>
  );
}

export const PETROL_STATION: ArtEntry = {
  Art: PetrolStation,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
