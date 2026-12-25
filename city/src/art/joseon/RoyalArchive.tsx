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

// Incident management: the archive where the court's record was kept. What
// happened is written down hour by hour on the table outside, then bound and
// shelved upstairs, and nobody may punish a writer for what it says.
const GROUND: Block = { u: 0.3, v: 0.22, w: 1.16, d: 0.74, h: 0.5 };
const GALLERY: Block = { u: 0.22, v: 0.14, z: 0.5, w: 1.32, d: 0.9, h: 0.07 };
const UPPER: Block = { u: 0.38, v: 0.3, z: 0.57, w: 1.0, d: 0.58, h: 0.56 };
const YARD: readonly Block[] = [
  { u: 0.08, v: 1.78, w: 0.62, d: 0.1, h: 0.14 },
  { u: 1.24, v: 1.78, w: 0.64, d: 0.1, h: 0.14 },
  { u: 1.78, v: 0.2, w: 0.1, d: 1.58, h: 0.14 },
];
const BOOKS = ["joseon-blue", "joseon-post", "joseon-blue"] as const;

const geometry = (frame: Frame) => {
  const rail = 0.2;
  const z = GALLERY.z! + GALLERY.h;
  const [u0, u1, v0, v1] = [0.25, 1.51, 0.17, 1.01];
  const posts = [
    ...[0, 1, 2, 3, 4].map((i) => [u0 + ((u1 - u0) * i) / 4, v1] as const),
    ...[0, 1].map((i) => [u1, v0 + ((v1 - v0) * i) / 2] as const),
  ];
  return {
    shadow: box(frame, { u: 0.22, v: 0.14, w: 1.5, d: 1.06, h: 0 }).top,
    ground: box(frame, GROUND),
    joints: [
      courses(frame, GROUND, "left", 3),
      courses(frame, GROUND, "right", 3),
    ],
    door: opening(frame, GROUND, "left", {
      at: 0.46,
      width: 0.26,
      bottom: 0,
      height: 0.4,
    }),
    vents: [0.14, 0.9].map((at) =>
      opening(frame, GROUND, "left", {
        at,
        width: 0.14,
        bottom: 0.2,
        height: 0.14,
      }),
    ),
    gallery: box(frame, GALLERY),
    upper: hall(frame, UPPER, {
      bays: { left: 3, right: 2 },
      doors: [
        ["left", 1],
        ["right", 0],
      ],
      plinth: 0.02,
    }),
    rails: strokes(frame, [
      [
        { u: u0, v: v1, z: z + rail },
        { u: u1, v: v1, z: z + rail },
        { u: u1, v: v0, z: z + rail },
      ],
      ...posts.map(([u, v]) => [
        { u, v, z },
        { u, v, z: z + rail },
      ]),
    ]),
    roof: tileRoof(frame, UPPER, { rise: 0.46, out: 0.2, lift: 0.12 }),
    yard: YARD.map((wall) => box(frame, wall)),
    coping: YARD.map((wall) =>
      box(frame, {
        u: wall.u - 0.02,
        v: wall.v - 0.02,
        z: 0.14,
        w: wall.w + 0.04,
        d: wall.d + 0.04,
        h: 0.06,
      }),
    ),
    table: box(frame, { u: 0.3, v: 1.24, z: 0.16, w: 0.76, d: 0.4, h: 0.06 }),
    legs: [
      box(frame, { u: 0.34, v: 1.28, w: 0.06, d: 0.32, h: 0.16 }),
      box(frame, { u: 0.96, v: 1.28, w: 0.06, d: 0.32, h: 0.16 }),
    ],
    page: box(frame, { u: 0.38, v: 1.29, z: 0.22, w: 0.6, d: 0.3, h: 0.03 }),
    script: strokes(frame, [
      [
        { u: 0.68, v: 1.29, z: 0.25 },
        { u: 0.68, v: 1.59, z: 0.25 },
      ],
      ...[0.46, 0.53, 0.6, 0.76, 0.83].map((u) => [
        { u, v: 1.34, z: 0.25 },
        { u, v: 1.54, z: 0.25 },
      ]),
    ]),
    chest: box(frame, { u: 1.2, v: 1.2, w: 0.44, d: 0.4, h: 0.12 }),
    books: BOOKS.map((_, i) =>
      box(frame, {
        u: 1.24,
        v: 1.23,
        z: 0.12 + i * 0.12,
        w: 0.36,
        d: 0.32,
        h: 0.11,
      }),
    ),
  };
};

function RoyalArchive({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.ground} fill="joseon-stone" />
        <g className="detail joseon-fine">
          {g.joints.map((d) => (
            <Line key={d} d={d} />
          ))}
          {g.vents.map((d) => (
            <Shape key={d} d={d} fill="joseon-coal" shade="left" />
          ))}
        </g>
        <Shape d={g.door} fill="joseon-post" shade="left" />
        <Solid faces={g.gallery} fill="joseon-wood" />
        <HallParts part={g.upper} />
        <Line d={g.rails} className="joseon-rail" />
        <TileRoofParts part={g.roof} />
        <g className="joseon-fine">
          {g.legs.map((faces, i) => (
            <Solid key={i} faces={faces} fill="joseon-wood" />
          ))}
          <Solid faces={g.table} fill="joseon-wood" />
          <Solid faces={g.page} fill="joseon-paper" />
          <g className="detail joseon-fine">
            <Line d={g.script} />
          </g>
          <Solid faces={g.chest} fill="joseon-wood" />
          {g.books.map((faces, i) => (
            <Solid key={i} faces={faces} fill={BOOKS[i]} />
          ))}
        </g>
        {[2, 0, 1].map((i) => (
          <g key={i}>
            <Solid faces={g.yard[i]} fill="joseon-wall" />
            <Solid faces={g.coping[i]} fill="joseon-tile" />
          </g>
        ))}
      </g>
    </>
  );
}

export const ROYAL_ARCHIVE: ArtEntry = {
  Art: RoyalArchive,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
