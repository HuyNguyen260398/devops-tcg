import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  taper,
  type Block,
  type Frame,
  type Poly,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { Fine, Shadow, strokes } from "./parts";

// Zero trust: a Brazilian modernist airport. Being in the building gets you
// nowhere: your pass is read at the entrance, again at the gate, and again at
// the foot of the aeroplane's steps.
const HALL: Block = { u: 0.16, v: 0.2, w: 1.2, d: 0.52, h: 0.46 };
const FRONT = HALL.v + HALL.d;
const SLAB: Block = { u: 0.08, v: 0.12, z: 0.46, w: 1.36, d: 0.76, h: 0.09 };
const COLUMNS = [0.14, 0.4, 0.66, 0.92, 1.18];
const TOWER = { u: 1.72, v: 0.36 };
const CHECKS = [
  { u: 0.3, v: 1.0 },
  { u: 0.3, v: 1.34 },
] as const;

// A scanner arch: two posts and a lintel, with a green lamp on top.
const check = (frame: Frame, { u, v }: { u: number; v: number }) => ({
  posts: [u, u + 0.24].map((at) =>
    box(frame, { u: at, v, w: 0.05, d: 0.08, h: 0.34 }),
  ),
  lintel: box(frame, { u, v, z: 0.34, w: 0.29, d: 0.08, h: 0.07 }),
  lamp: box(frame, {
    u: u + 0.11,
    v: v + 0.01,
    z: 0.41,
    w: 0.07,
    d: 0.06,
    h: 0.05,
  }),
});

// The aeroplane, nose towards the right corner, drawn long and then fitted
// between the last check and the edge of the apron.
const plane = (frame: Frame) => {
  const along = (u: number) => 0.4 + u * 0.79;
  const at = (points: ReadonlyArray<readonly [number, number, number]>): Poly =>
    points.map(([u, v, z]) => project(frame, { u: along(u), v, z }));
  const near = 1.52;
  const far = 1.36;
  const mid = (near + far) / 2;
  return {
    farWing: at([
      [1.1, far, 0.24],
      [1.32, far, 0.24],
      [1.06, 0.94, 0.27],
      [0.94, 0.94, 0.27],
    ]),
    side: at([
      [0.66, near, 0.24],
      [0.8, near, 0.14],
      [1.72, near, 0.14],
      [1.88, mid, 0.2],
      [1.72, near, 0.34],
      [0.66, near, 0.34],
    ]),
    top: at([
      [0.6, mid, 0.36],
      [0.7, far, 0.36],
      [1.66, far, 0.36],
      [1.88, mid, 0.2],
      [1.72, near, 0.34],
      [0.66, near, 0.34],
    ]),
    fin: at([
      [0.64, mid, 0.36],
      [0.94, mid, 0.36],
      [0.72, mid, 0.68],
      [0.6, mid, 0.68],
    ]),
    nearWing: at([
      [1.08, near, 0.2],
      [1.34, near, 0.2],
      [1.06, 1.94, 0.23],
      [0.94, 1.94, 0.23],
    ]),
    panes: strokes(
      frame,
      [0.86, 0.94, 1.02, 1.1, 1.18, 1.26, 1.34, 1.42].map((u) => [
        { u: along(u), v: near, z: 0.28 },
        { u: along(u + 0.03), v: near, z: 0.28 },
      ]),
    ),
    screen: at([
      [1.7, near, 0.25],
      [1.7, near, 0.33],
      [1.79, mid + 0.02, 0.27],
      [1.79, mid + 0.02, 0.22],
    ]),
  };
};

const geometry = (frame: Frame) => {
  const curve = (u: number) => {
    const p = (du: number, z: number) =>
      project(frame, { u: u + du, v: FRONT + 0.1, z });
    const [a, b, c, d] = [p(0, 0.46), p(0.05, 0), p(0.09, 0), p(0.14, 0.46)];
    const [e, f] = [p(0.06, 0.24), p(0.08, 0.24)];
    return `M ${a.x} ${a.y} Q ${e.x} ${e.y} ${b.x} ${b.y} L ${c.x} ${c.y} Q ${f.x} ${f.y} ${d.x} ${d.y} Z`;
  };
  return {
    shadow: box(frame, { ...SLAB, z: 0, w: 1.44, d: 0.86, h: 0 }).top,
    apron: box(frame, { u: 0.56, v: 0.98, w: 1.4, d: 0.98, h: 0 }).top,
    lane: strokes(frame, [
      [
        { u: 0.6, v: 1.72, z: 0 },
        { u: 1.92, v: 1.72, z: 0 },
      ],
    ]),
    hall: box(frame, HALL),
    mullions: strokes(frame, [
      ...[0.36, 0.56, 0.76, 0.96, 1.16].map((u) => [
        { u, v: FRONT, z: 0 },
        { u, v: FRONT, z: 0.46 },
      ]),
      ...[0.38, 0.55].map((v) => [
        { u: HALL.u + HALL.w, v, z: 0 },
        { u: HALL.u + HALL.w, v, z: 0.46 },
      ]),
    ]),
    door: opening(frame, HALL, "left", {
      at: 0.14,
      width: 0.2,
      bottom: 0,
      height: 0.3,
    }),
    columns: COLUMNS.map(curve),
    slab: box(frame, SLAB),
    skylights: [0.4, 0.8, 1.2].map((u) =>
      cylinder(frame, { u, v: 0.48, z: 0.55, r: 0.12, h: 0.08 }),
    ),
    stem: taper(frame, { ...TOWER, z: 0, r: 0.13, h: 1.3, top: 0.08 }),
    cup: taper(frame, { ...TOWER, z: 1.24, r: 0.08, h: 0.14, top: 0.2 }),
    cab: cylinder(frame, { ...TOWER, z: 1.38, r: 0.19, h: 0.2 }),
    cap: cylinder(frame, { ...TOWER, z: 1.58, r: 0.22, h: 0.06 }),
    mast: strokes(frame, [
      [
        { ...TOWER, z: 1.64 },
        { ...TOWER, z: 1.94 },
      ],
    ]),
    peak: [project(frame, { ...TOWER, z: 1.96 })],
    path: box(frame, { u: 0.33, v: 0.76, w: 0.23, d: 0.92, h: 0 }).top,
    checks: CHECKS.map((place) => check(frame, place)),
    plane: plane(frame),
    // The steps up to the aeroplane's door, and the last check beside them.
    steps: [0, 1, 2].map((i) =>
      box(frame, {
        u: 1.0,
        v: 1.54 + (2 - i) * 0.07,
        w: 0.14,
        d: 0.07,
        h: 0.07 * (i + 1),
      }),
    ),
    last: box(frame, { u: 0.84, v: 1.66, w: 0.08, d: 0.08, h: 0.22 }),
    lastLamp: box(frame, {
      u: 0.85,
      v: 1.67,
      z: 0.22,
      w: 0.06,
      d: 0.06,
      h: 0.05,
    }),
  };
};

function Airport({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape points={g.apron} fill="watch-ash" />
        <Shape points={g.path} fill="watch-cream" />
        <Solid faces={g.hall} fill="watch-glass" />
        <Shape d={g.door} fill="watch-iron" shade="left" />
        <Fine>
          <Line d={g.mullions} />
        </Fine>
        <g className="watch-fine">
          {g.columns.map((d) => (
            <Shape key={d} d={d} fill="watch-cream" shade="left" />
          ))}
        </g>
        <Solid faces={g.slab} fill="watch-cream" />
        <g className="detail">
          {g.skylights.map(({ body, top }) => (
            <g key={body}>
              <Shape d={body} fill="watch-cream" shade="left" />
              <Shape d={top} fill="watch-glass" shade="top" />
            </g>
          ))}
        </g>
        <Shape d={g.stem} fill="watch-cream" shade="left" />
        <Shape d={g.cup} fill="watch-cream" shade="right" />
        <Shape d={g.cab.body} fill="watch-glass" shade="left" />
        <Shape d={g.cap.body} fill="watch-red" shade="left" />
        <Shape d={g.cap.top} fill="watch-cream" shade="top" />
        <Line d={g.mast} />
        <Fine>
          {g.checks.map(({ posts, lintel, lamp }, i) => (
            <g key={i}>
              {posts.map((faces, j) => (
                <Solid key={j} faces={faces} fill="watch-blue" />
              ))}
              <Solid faces={lintel} fill="watch-blue" />
              <Solid faces={lamp} fill="watch-green" />
            </g>
          ))}
          <Line d={g.lane} />
        </Fine>
        <Shape points={g.plane.farWing} fill="watch-slate" shade="top" />
        <Shape points={g.plane.side} fill="watch-cream" shade="left" />
        <Shape points={g.plane.top} fill="watch-cream" shade="top" />
        <Shape points={g.plane.fin} fill="watch-green" shade="left" />
        <Shape points={g.plane.nearWing} fill="watch-slate" shade="top" />
        <Fine>
          <Line d={g.plane.panes} className="watch-bar" />
          <Shape points={g.plane.screen} fill="watch-iron" />
          <Solid faces={g.last} fill="watch-blue" />
          <Solid faces={g.lastLamp} fill="watch-green" />
          {[...g.steps].reverse().map((faces, i) => (
            <Solid key={i} faces={faces} fill="watch-stone" />
          ))}
        </Fine>
      </g>
    </>
  );
}

export const AIRPORT: ArtEntry = {
  Art: Airport,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
