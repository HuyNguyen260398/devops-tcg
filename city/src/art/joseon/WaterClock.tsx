import type { WorldBuilding } from "@/lib/world";
import {
  box,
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
  hall,
  HallParts,
  pot,
  PotParts,
  Shadow,
  strokes,
  tileRoof,
  TileRoofParts,
} from "./parts";

// SLOs and error budgets: a water clock. Water steps down from jar to jar into
// a tall glass whose board is marked green, amber and red: how much of the
// period's allowance has already run out, for anyone to read.
const HOUSE: Block = { u: 0.22, v: 0.18, w: 1.52, d: 0.56, h: 0.74 };
const STEPS: readonly Block[] = [
  { u: 0.16, v: 1.02, w: 0.5, d: 0.5, h: 0.62 },
  { u: 0.66, v: 1.02, w: 0.42, d: 0.5, h: 0.38 },
  { u: 1.08, v: 1.02, w: 0.38, d: 0.5, h: 0.16 },
];
const JARS = [
  { u: 0.4, z: 0.62, r: 0.19, h: 0.3 },
  { u: 0.87, z: 0.38, r: 0.15, h: 0.24 },
  { u: 1.27, z: 0.16, r: 0.11, h: 0.2 },
] as const;
const BOARD: Block = { u: 1.7, v: 1.02, w: 0.05, d: 0.26, h: 1.02 };
const BANDS = ["joseon-fire", "joseon-gold", "joseon-leaf"] as const;

const geometry = (frame: Frame) => {
  const v = 1.27;
  const spill = (from: (typeof JARS)[number], to: number, down: number) => [
    { u: from.u + from.r * 0.9, v, z: from.z + from.h * 0.55 },
    { u: to, v, z: from.z + from.h * 0.5 },
    { u: to, v, z: down },
  ];
  return {
    shadow: box(frame, { u: 0.2, v: 0.18, w: 1.7, d: 1.3, h: 0 }).top,
    house: hall(frame, HOUSE, {
      bays: { left: 4, right: 1 },
      doors: [
        ["left", 0],
        ["left", 1],
        ["left", 2],
        ["left", 3],
      ],
    }),
    roof: tileRoof(frame, HOUSE, { rise: 0.44 }),
    steps: STEPS.map((step) => box(frame, step)),
    jars: JARS.map(({ u, z, r, h }) => pot(frame, { u, v, z }, { r, h })),
    spills: strokes(frame, [
      spill(JARS[0], 0.8, 0.62),
      spill(JARS[1], 1.22, 0.36),
      spill(JARS[2], 1.5, 0.5),
    ]),
    board: box(frame, BOARD),
    // Red at the bottom: the lower the float, the less is left.
    bands: BANDS.map((_, i) => {
      const [low, high] = [0.12 + i * 0.28, 0.4 + i * 0.28];
      return [
        project(frame, { u: 1.75, v: 1.05, z: low }),
        project(frame, { u: 1.75, v: 1.25, z: low }),
        project(frame, { u: 1.75, v: 1.25, z: high }),
        project(frame, { u: 1.75, v: 1.05, z: high }),
      ];
    }),
    glass: pot(frame, { u: 1.54, v: 1.62, z: 0.08 }, { r: 0.17, h: 0.86 }),
    water: pot(frame, { u: 1.54, v: 1.62, z: 0.08 }, { r: 0.17, h: 0.48 }),
    foot: box(frame, { u: 1.32, v: 1.4, w: 0.44, d: 0.44, h: 0.08 }),
    pointer: strokes(frame, [
      [
        { u: 1.54, v: 1.62, z: 0.56 },
        { u: 1.54, v: 1.62, z: 1.12 },
      ],
      [
        { u: 1.54, v: 1.62, z: 1.12 },
        { u: 1.75, v: 1.2, z: 0.62 },
      ],
    ]),
    gong: box(frame, { u: 0.3, v: 1.66, w: 0.5, d: 0.2, h: 0.12 }),
    bell: pot(frame, { u: 0.55, v: 1.76, z: 0.12 }, { r: 0.09, h: 0.16 }),
  };
};

function WaterClock({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <HallParts part={g.house} />
        <TileRoofParts part={g.roof} />
        {g.steps.map((faces, i) => (
          <Solid key={i} faces={faces} fill="joseon-stone" />
        ))}
        {g.jars.map((part, i) => (
          <PotParts
            key={i}
            part={part}
            fill="joseon-bronze"
            mouth="joseon-water"
          />
        ))}
        <Line d={g.spills} className="joseon-spill" />
        <Solid faces={g.board} fill="joseon-wood" />
        {g.bands.map((points, i) => (
          <Shape key={i} points={points} fill={BANDS[i]} shade="right" />
        ))}
        <Solid faces={g.foot} fill="joseon-granite" />
        <PotParts part={g.glass} fill="joseon-glass" mouth="joseon-glass" />
        <PotParts part={g.water} fill="joseon-water" mouth="joseon-water" />
        <Line d={g.pointer} />
        <Solid faces={g.gong} fill="joseon-wood" />
        <PotParts part={g.bell} fill="joseon-gold" mouth="joseon-gold" />
      </g>
    </>
  );
}

export const WATER_CLOCK: ArtEntry = {
  Art: WaterClock,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
