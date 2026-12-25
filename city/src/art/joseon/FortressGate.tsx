import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  courses,
  hall,
  HallParts,
  Shadow,
  strokes,
  tileRoof,
  TileRoofParts,
} from "./parts";

// Infrastructure as Code: a fortress gate and the manual it was built from.
// The page on the stand draws every part, so when the gate was lost it could
// be raised again just as it was, and the next blocks are cut to the page.
const WALL: Block = { u: 0.22, v: 0.24, w: 1.5, d: 0.72, h: 0.78 };
const HOUSE: Block = { u: 0.44, v: 0.36, z: 0.78, w: 1.06, d: 0.48, h: 0.46 };
const PAGE: Block = { u: 0.2, v: 1.5, z: 0.16, w: 0.86, d: 0.05, h: 0.62 };
const STONES: readonly Block[] = [
  { u: 1.28, v: 1.36, w: 0.26, d: 0.2, h: 0.16 },
  { u: 1.6, v: 1.36, w: 0.26, d: 0.2, h: 0.16 },
  { u: 1.28, v: 1.64, w: 0.26, d: 0.2, h: 0.16 },
  { u: 1.42, v: 1.5, z: 0.16, w: 0.26, d: 0.2, h: 0.16 },
];
const TEETH = [0, 1, 2, 3, 4] as const;

const geometry = (frame: Frame) => {
  const page = (along: number, up: number) => ({
    u: PAGE.u + along,
    v: PAGE.v + PAGE.d,
    z: PAGE.z! + up,
  });
  return {
    shadow: box(frame, { u: 0.22, v: 0.24, w: 1.66, d: 0.9, h: 0 }).top,
    wall: box(frame, WALL),
    courses: [
      courses(frame, WALL, "left", 4),
      courses(frame, WALL, "right", 4),
    ],
    arch: opening(
      frame,
      WALL,
      "left",
      { at: 0.53, width: 0.44, bottom: 0, height: 0.4 },
      { arch: true },
    ),
    leaves: opening(
      frame,
      WALL,
      "left",
      { at: 0.58, width: 0.34, bottom: 0, height: 0.36 },
      { arch: true },
    ),
    seam: strokes(frame, [
      [
        { u: 0.97, v: 0.96, z: 0 },
        { u: 0.97, v: 0.96, z: 0.46 },
      ],
    ]),
    house: hall(frame, HOUSE, {
      bays: { left: 3, right: 1 },
      doors: [
        ["left", 0],
        ["left", 1],
        ["left", 2],
      ],
      plinth: 0.06,
    }),
    roof: tileRoof(frame, HOUSE, { rise: 0.42 }),
    teeth: TEETH.map((i) =>
      box(frame, {
        u: 0.24 + i * 0.31,
        v: 0.88,
        z: 0.78,
        w: 0.2,
        d: 0.08,
        h: 0.16,
      }),
    ),
    side: [0.26, 0.54].map((v) =>
      box(frame, { u: 1.64, v, z: 0.78, w: 0.08, d: 0.2, h: 0.16 }),
    ),
    legs: [0.24, 0.94].map((u) =>
      box(frame, { u, v: 1.5, w: 0.06, d: 0.05, h: 0.16 }),
    ),
    page: box(frame, PAGE),
    // The gate again, as a drawing: wall, arch, house and roof.
    drawing: strokes(frame, [
      [page(0.16, 0.1), page(0.16, 0.28), page(0.7, 0.28), page(0.7, 0.1)],
      [page(0.1, 0.1), page(0.76, 0.1)],
      [page(0.36, 0.1), page(0.36, 0.2), page(0.5, 0.2), page(0.5, 0.1)],
      [page(0.26, 0.28), page(0.26, 0.38), page(0.6, 0.38), page(0.6, 0.28)],
      [
        page(0.18, 0.4),
        page(0.32, 0.52),
        page(0.54, 0.52),
        page(0.68, 0.4),
        page(0.18, 0.4),
      ],
    ]),
    stones: STONES.map((stone) => box(frame, stone)),
  };
};

function FortressGate({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.wall} fill="joseon-stone" />
        <g className="detail joseon-fine">
          {g.courses.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
        <Shape d={g.arch} fill="joseon-granite" shade="left" />
        <Shape d={g.leaves} fill="joseon-post" shade="left" />
        <Line d={g.seam} />
        <HallParts part={g.house} />
        <TileRoofParts part={g.roof} />
        {[...g.side, ...g.teeth].map((faces, i) => (
          <Solid key={i} faces={faces} fill="joseon-stone" />
        ))}
        {g.legs.map((faces, i) => (
          <Solid key={i} faces={faces} fill="joseon-wood" />
        ))}
        <Solid faces={g.page} fill="joseon-wood" />
        <Shape points={g.page.left} fill="joseon-paper" shade="left" />
        <Line d={g.drawing} className="joseon-ink" />
        {g.stones.map((faces, i) => (
          <Solid key={i} faces={faces} fill="joseon-stone" />
        ))}
      </g>
    </>
  );
}

export const FORTRESS_GATE: ArtEntry = {
  Art: FortressGate,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
