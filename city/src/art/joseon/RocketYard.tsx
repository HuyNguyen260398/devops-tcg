import type { WorldBuilding } from "@/lib/world";
import {
  box,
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
  courses,
  hall,
  HallParts,
  Shadow,
  strokes,
  tileRoof,
  TileRoofParts,
} from "./parts";

// Chaos engineering: the town's own rocket cart, aimed at the town's own wall.
// A length of it inside a roped-off yard is shot at on purpose, on a quiet
// day: what gives way is mended before anyone else finds it.
const WALL: Block = { u: 0.12, v: 0.72, w: 0.24, d: 1.12, h: 0.74 };
const SHED: Block = { u: 0.62, v: 0.16, w: 1.0, d: 0.42, h: 0.5 };
const BOX: Block = { u: 1.18, v: 1.0, z: 0.42, w: 0.24, d: 0.52, h: 0.36 };
const POSTS = [0.5, 0.94, 1.38, 1.84] as const;

const geometry = (frame: Frame) => {
  const face = WALL.u + WALL.w;
  const gap = (points: readonly (readonly [number, number])[]) =>
    points.map(([v, z]) => project(frame, { u: face, v, z }));
  const wheel = (v: number, r: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return project(frame, {
        u: 1.3 + Math.cos(a) * r,
        v,
        z: 0.25 + Math.sin(a) * r * 0.98,
      });
    });
  const spoke = (a: number): Point3[] => [
    { u: 1.3 - Math.cos(a) * 0.23, v: 1.62, z: 0.25 - Math.sin(a) * 0.23 },
    { u: 1.3 + Math.cos(a) * 0.23, v: 1.62, z: 0.25 + Math.sin(a) * 0.23 },
  ];
  const holes = [0.09, 0.18, 0.27].flatMap((up) =>
    [0.08, 0.2, 0.32, 0.44].map((along) => {
      const { x, y } = project(frame, {
        u: BOX.u + BOX.w,
        v: BOX.v + along,
        z: BOX.z! + up,
      });
      return `M ${x - 1.4} ${y} a 1.4 1.6 0 1 0 2.8 0 a 1.4 1.6 0 1 0 -2.8 0 Z`;
    }),
  );
  return {
    shadow: box(frame, { u: 0.12, v: 0.72, w: 0.5, d: 1.12, h: 0 }).top,
    shed: hall(frame, SHED, {
      bays: { left: 3, right: 1 },
      doors: [["left", 1]],
      plinth: 0.08,
    }),
    roof: tileRoof(frame, SHED, { rise: 0.34, out: 0.11 }),
    wall: box(frame, WALL),
    joints: [courses(frame, WALL, "left", 4), courses(frame, WALL, "right", 4)],
    // The breach, and the new stone already going into the bottom of it.
    breach: gap([
      [1.0, 0.74],
      [1.06, 0.52],
      [0.98, 0.4],
      [1.12, 0.2],
      [1.36, 0.24],
      [1.5, 0.42],
      [1.42, 0.56],
      [1.52, 0.74],
    ]),
    patch: gap([
      [1.08, 0.2],
      [1.4, 0.2],
      [1.46, 0.38],
      [1.02, 0.38],
    ]),
    teeth: [0.74, 1.6].map((v) =>
      box(frame, { u: 0.12, v, z: 0.74, w: 0.24, d: 0.22, h: 0.14 }),
    ),
    rubble: [
      box(frame, { u: 0.42, v: 1.08, w: 0.16, d: 0.14, h: 0.1 }),
      box(frame, { u: 0.46, v: 1.34, w: 0.12, d: 0.12, h: 0.08 }),
    ],
    // Rockets in the wall, and one on its way.
    rockets: strokes(frame, [
      [
        { u: face, v: 0.86, z: 0.5 },
        { u: face + 0.24, v: 0.86, z: 0.6 },
      ],
      [
        { u: face, v: 1.66, z: 0.42 },
        { u: face + 0.24, v: 1.66, z: 0.52 },
      ],
      [
        { u: 0.74, v: 1.24, z: 0.72 },
        { u: 1.0, v: 1.24, z: 0.76 },
      ],
    ]),
    spark: [
      { u: 1.0, v: 1.2, z: 0.76 },
      { u: 1.12, v: 1.24, z: 0.77 },
      { u: 1.0, v: 1.28, z: 0.76 },
      { u: 1.0, v: 1.24, z: 0.82 },
    ].map((point) => project(frame, point)),
    farWheel: wheel(0.94, 0.24),
    axle: box(frame, { u: 1.14, v: 0.98, z: 0.26, w: 0.32, d: 0.56, h: 0.16 }),
    launcher: box(frame, BOX),
    holes: holes.join(" "),
    shafts: strokes(
      frame,
      [1.08, 1.44].map((v) => [
        { u: 1.46, v, z: 0.32 },
        { u: 1.86, v, z: 0.06 },
      ]),
    ),
    wheel: wheel(1.62, 0.25),
    hub: wheel(1.62, 0.05),
    spokes: strokes(
      frame,
      [0, 1, 2, 3].map((i) => spoke((i * Math.PI) / 4)),
    ),
    fence: POSTS.map((u) =>
      box(frame, { u, v: 1.86, w: 0.05, d: 0.05, h: 0.26 }),
    ),
    rope: strokes(frame, [
      POSTS.flatMap((u, i) =>
        i === POSTS.length - 1
          ? [{ u: u + 0.02, v: 1.91, z: 0.22 }]
          : [
              { u: u + 0.02, v: 1.91, z: 0.22 },
              { u: u + 0.24, v: 1.91, z: 0.13 },
            ],
      ),
    ]),
  };
};

function RocketYard({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <HallParts part={g.shed} />
        <TileRoofParts part={g.roof} />
        <Solid faces={g.wall} fill="joseon-stone" />
        <g className="detail joseon-fine">
          {g.joints.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
        <Shape points={g.breach} fill="joseon-coal" shade="right" />
        <Shape points={g.patch} fill="joseon-gold" shade="right" />
        {[...g.teeth, ...g.rubble].map((faces, i) => (
          <Solid key={i} faces={faces} fill="joseon-stone" />
        ))}
        <Line d={g.rockets} className="joseon-hoop" />
        <Shape points={g.spark} fill="joseon-fire" />
        <Shape points={g.farWheel} fill="joseon-wood" />
        <Solid faces={g.axle} fill="joseon-wood" />
        <Solid faces={g.launcher} fill="joseon-post" />
        <g className="joseon-fine">
          <Shape d={g.holes} fill="joseon-coal" />
        </g>
        <Line d={g.shafts} className="joseon-bar" />
        <Shape points={g.wheel} fill="joseon-wood" shade="left" />
        <Line d={g.spokes} />
        <Shape points={g.hub} fill="joseon-gold" />
        <g className="joseon-fine">
          {g.fence.map((faces, i) => (
            <Solid key={i} faces={faces} fill="joseon-post" />
          ))}
          <Line d={g.rope} />
        </g>
      </g>
    </>
  );
}

export const ROCKET_YARD: ArtEntry = {
  Art: RocketYard,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
