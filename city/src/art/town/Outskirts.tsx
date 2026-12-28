import { memo } from "react";
import { CITY_SIZE } from "@/data/cityGrid";
import type { Clearing } from "@/lib/clearing";
import {
  footprintCorners,
  toScreen,
  type ScreenPoint,
  type TilePoint,
} from "@/lib/iso";
import {
  HIGHWAY,
  HIGHWAY_ROW,
  HIGHWAY_WIDTH,
  LANDFORMS,
  POLES,
  WELCOME,
  lift,
  type Landform,
  type Scrub,
} from "@/lib/outskirts";
import { HABITATS, SCRUB_CLEAR as SCRUB, inFront } from "@/lib/wildlife";
import { HabitatArt } from "./Wildlife";
import { box, frameOf } from "../kit";
import { Shape, Solid } from "../KitShapes";
import { recorder } from "../record";

// The desert round the city. Drawn in two passes: what lies behind the city
// goes under its ground, and the few low rocks in front of it go over.

// A recording needs every digit: they say where the point is in 3D.
const round = (n: number) => (recorder ? n : Math.round(n * 10) / 10);
const pts = (points: readonly ScreenPoint[]) =>
  points.map(({ x, y }) => ({ x: round(x), y: round(y) }));
const d = (points: readonly ScreenPoint[]) =>
  `M${pts(points)
    .map(({ x, y }) => `${x} ${y}`)
    .join("L")}`;

// A frame big enough for anything in the desert, for the kit's boxes.
const SPAN = 600;
const desert = frameOf(
  footprintCorners(
    { col: -SPAN, row: -SPAN },
    { cols: SPAN * 2, rows: SPAN * 2 },
  ),
  { cols: SPAN * 2, rows: SPAN * 2 },
);
const at = ({ col, row }: TilePoint) => ({ u: col + SPAN, v: row + SPAN });

const isFront = ({ col, row }: TilePoint) =>
  col >= CITY_SIZE.cols || row >= CITY_SIZE.rows;

const rect = (from: TilePoint, to: TilePoint) =>
  `${d(footprintCorners(from, { cols: to.col - from.col, rows: to.row - from.row }))}Z`;

const HIGHWAY_D = HIGHWAY.map(({ from, to }) =>
  rect(
    { col: from, row: HIGHWAY_ROW },
    { col: to, row: HIGHWAY_ROW + HIGHWAY_WIDTH },
  ),
).join("");
const along = (row: number) =>
  HIGHWAY.map(({ from, to }) =>
    d([toScreen({ col: from, row }), toScreen({ col: to, row })]),
  ).join("");
const MIDDLE = HIGHWAY_ROW + HIGHWAY_WIDTH / 2;
const CENTRE_LINES = along(MIDDLE - 0.06) + along(MIDDLE + 0.06);
const EDGE_LINES =
  along(HIGHWAY_ROW + 0.12) + along(HIGHWAY_ROW + HIGHWAY_WIDTH - 0.12);

function Highway() {
  return (
    <g className="highway" aria-hidden="true">
      <path className="highway-shoulder" d={HIGHWAY_D} />
      <path className="road-paving" d={HIGHWAY_D} />
      <path className="highway-edge" d={EDGE_LINES} />
      <path className="highway-centre" d={CENTRE_LINES} />
    </g>
  );
}

// Signed area in tile space, to know which way an outline winds.
const windsClockwise = (base: readonly TilePoint[]) =>
  base.reduce((sum, p, i) => {
    const q = base[(i + 1) % base.length];
    return sum + (p.col * q.row - q.col * p.row);
  }, 0) > 0;

type Vec = readonly [number, number, number];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const v3 = ({ col, row }: TilePoint, z: number): Vec => [col, row, z];
const screen = ([col, row, z]: Vec) => lift({ col, row }, z);
// Toward the viewer: larger col, row and height all come nearer.
const facing = (n: Vec) => n[0] + n[1] + n[2] > 0;
const shadeOf = (n: Vec): "left" | "right" | "top" =>
  n[2] > Math.max(Math.abs(n[0]), Math.abs(n[1])) * 1.4
    ? "top"
    : n[1] > n[0]
      ? "left"
      : "right";

// A rock's faces, those turned the same way as one shape: they never overlap,
// and every shape is redrawn on each step of a pan. A recording takes them one
// by one, since the 3D city stands each up on its own.
interface RockFace {
  readonly d: string;
  readonly shade: ReturnType<typeof shadeOf>;
}
const joined = (faces: readonly RockFace[]): readonly RockFace[] =>
  recorder
    ? faces
    : [...new Set(faces.map(({ shade }) => shade))].map((shade) => ({
        shade,
        d: faces
          .filter((face) => face.shade === shade)
          .map((face) => face.d)
          .join(""),
      }));

function RockFaces({
  faces,
  fill,
}: {
  readonly faces: readonly RockFace[];
  readonly fill: string;
}) {
  return (
    <>
      {joined(faces).map((face, i) => (
        <Shape key={i} d={face.d} fill={fill} shade={face.shade} />
      ))}
    </>
  );
}

// A flat-topped rock: its walls in two bands of colour, then its top.
function Mesa({ form }: { form: Landform }) {
  const base = windsClockwise(form.base) ? form.base : [...form.base].reverse();
  const shrink = form.kind === "butte" ? 0.82 : 0.9;
  const level = (z: number, k: number) =>
    base.map((p) =>
      v3(
        {
          col: form.centre.col + (p.col - form.centre.col) * k,
          row: form.centre.row + (p.row - form.centre.row) * k,
        },
        z,
      ),
    );
  const h = form.height;
  const mid = 0.55;
  const rings = [
    level(0, 1),
    level(h * mid, 1 - (1 - shrink) * mid),
    level(h, shrink),
  ];
  const walls = (lo: Vec[], hi: Vec[]): RockFace[] =>
    lo.flatMap((a, i) => {
      const b = lo[(i + 1) % lo.length];
      const n = cross(sub(b, a), [0, 0, 1]);
      if (!facing(n)) return [];
      const quad = [a, b, hi[(i + 1) % hi.length], hi[i]].map(screen);
      return [{ d: `${d(quad)}Z`, shade: shadeOf(n) }];
    });
  return (
    <g className="landform">
      <RockFaces faces={walls(rings[0], rings[1])} fill="mesa" />
      <RockFaces faces={walls(rings[1], rings[2])} fill="mesa-band" />
      <Shape d={`${d(rings[2].map(screen))}Z`} fill="mesa-top" />
    </g>
  );
}

// A peak: faces from its outline up to an off-centre summit.
function Peak({ form }: { form: Landform }) {
  const base = windsClockwise(form.base) ? form.base : [...form.base].reverse();
  const apex = v3(
    { col: form.centre.col - 0.4, row: form.centre.row - 0.6 },
    form.height,
  );
  const ring = base.map((p) => v3(p, 0));
  const faces = ring
    .map((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const n = cross(sub(b, a), sub(apex, a));
      return { a, b, n };
    })
    .filter(({ n }) => facing(n));
  return (
    <g className="landform">
      <RockFaces
        faces={faces.map(({ a, b, n }) => ({
          d: `${d([a, b, apex].map(screen))}Z`,
          shade: shadeOf(n),
        }))}
        fill="range"
      />
    </g>
  );
}

const Formation = memo(function Formation({ form }: { form: Landform }) {
  return form.kind === "peak" ? <Peak form={form} /> : <Mesa form={form} />;
});

// An ellipse as a path, so many of them are one element.
const oval = (x: number, y: number, rx: number, ry = rx) =>
  `M${round(x - rx)} ${round(y)}a${round(rx)} ${round(ry)} 0 1 0 ${round(rx * 2)} 0a${round(rx)} ${round(ry)} 0 1 0 ${round(-rx * 2)} 0Z`;

const scrubPath = ({ tile, kind, size }: Scrub): string => {
  const { x, y } = toScreen(tile);
  const r = size * (kind === "shrub" ? 4 : 5);
  return kind === "shrub"
    ? oval(x - r * 0.8, y - r * 0.7, r * 0.8) +
        oval(x + r * 0.8, y - r * 0.7, r * 0.8) +
        oval(x, y - r * 1.2, r)
    : oval(x, y - r * 0.3, r, r * 0.6);
};

// How big a piece of desert shares one path, in screen pixels: small enough
// that a piece off the screen costs nothing to draw.
const PATCH = 640;
const patches = (items: readonly Scrub[]): Scrub[][] => {
  // A recording takes each plant by itself, to stand it up on its own.
  if (recorder) return items.map((item) => [item]);
  const found = new Map<string, Scrub[]>();
  for (const item of items) {
    const { x, y } = toScreen(item.tile);
    const key = `${item.kind} ${Math.floor(x / PATCH)} ${Math.floor(y / PATCH)}`;
    found.set(key, [...(found.get(key) ?? []), item]);
  }
  return [...found.values()];
};

function ScrubArt({ items }: { readonly items: readonly Scrub[] }) {
  return (
    <g>
      {patches(items).map((patch, i) => (
        <path
          key={i}
          className={patch[0].kind === "shrub" ? "shrub" : "desert-rock"}
          d={patch.map(scrubPath).join("")}
        />
      ))}
    </g>
  );
}

function Pole({ tile }: { tile: TilePoint }) {
  const foot = lift(tile, 0);
  const top = lift(tile, 1.3);
  const arm = 9;
  return (
    <path
      className="telegraph-pole"
      d={`M${round(foot.x)} ${round(foot.y)}V${round(top.y)}M${round(top.x - arm)} ${round(top.y + 5 - arm / 2)}L${round(top.x + arm)} ${round(top.y + 5 + arm / 2)}`}
    />
  );
}

// "Welcome to DevOps City", by the highway as it comes in from the
// north-west.
function WelcomeSign() {
  const post = (dc: number) =>
    box(desert, {
      ...at({ col: WELCOME.col + 1.3 + dc, row: WELCOME.row - 0.08 }),
      w: 0.08,
      d: 0.08,
      h: 1.2,
    });
  const board = box(desert, {
    ...at(WELCOME),
    z: WELCOME.z,
    w: WELCOME.width,
    d: WELCOME.depth,
    h: WELCOME.height,
  });
  const anchor = lift(
    { col: WELCOME.col + 0.2, row: WELCOME.row + WELCOME.depth },
    1.55,
  );
  return (
    <g className="welcome-sign">
      <Solid faces={post(-0.9)} fill="timber" />
      <Solid faces={post(1.3)} fill="timber" />
      <Solid faces={board} fill="welcome-board" />
      <text
        className="welcome-text"
        transform={`matrix(1 0.5 0 1 ${round(anchor.x)} ${round(anchor.y)})`}
      >
        <tspan x="0" dy="0">
          WELCOME TO
        </tspan>
        <tspan x="0" dy="13" className="welcome-name">
          DevOps City
        </tspan>
      </text>
    </g>
  );
}

// The half of what stands in front of the city that a second city is drawn
// over, or the half drawn over it. Without either, all of it.
type Half = "before" | "after";
interface DesertProps {
  readonly moving?: boolean;
  // What makes way for a second city.
  readonly clearing?: Clearing;
}
const left = (
  thing: Landform | Scrub | TilePoint,
  tile: TilePoint,
  clearing?: Clearing,
  part?: Half,
) =>
  !clearing ||
  (!clearing.gone.has(thing) &&
    (!part || clearing.inFront(tile) === (part === "after")));

const BACK_SCRUB = SCRUB.filter((s) => !isFront(s.tile));
const FRONT_SCRUB = SCRUB.filter((s) => isFront(s.tile));

// Landforms and habitats, back to front.
const scenery = (
  front: boolean,
  moving: boolean,
  clearing?: Clearing,
  part?: Half,
) =>
  [
    ...LANDFORMS.map((form, i) => ({
      form,
      key: `f${i}`,
    }))
      .filter(
        ({ form }) =>
          form.front === front && left(form, form.centre, clearing, part),
      )
      .map(({ form, key }) => ({
        depth: form.centre.col + form.centre.row,
        node: <Formation key={key} form={form} />,
      })),
    ...HABITATS.filter(
      (h) => inFront(h) === front && left(h.centre, h.centre, clearing, part),
    ).map((h) => ({
      depth: h.centre.col + h.centre.row,
      node: <HabitatArt key={h.kind} h={h} moving={moving} />,
    })),
  ]
    .sort((a, b) => a.depth - b.depth)
    .map(({ node }) => node);

// The plants and the poles, which lie under the rocks.
const strewn = (front: boolean, clearing?: Clearing, part?: Half) => (
  <>
    <ScrubArt
      items={(front ? FRONT_SCRUB : BACK_SCRUB).filter((s) =>
        left(s, s.tile, clearing, part),
      )}
    />
    {POLES.filter(
      (p) => isFront(p) === front && left(p, p, clearing, part),
    ).map((p) => (
      <Pole key={p.col} tile={p} />
    ))}
  </>
);

// Memoised: the map re-renders as the robot and the cars move, and the
// desert never changes.
export const DesertBehind = memo(function DesertBehind({
  moving = false,
  clearing,
}: DesertProps) {
  return (
    <g className="desert" aria-hidden="true">
      <Highway />
      {strewn(false, clearing)}
      <WelcomeSign />
      {scenery(false, moving, clearing)}
    </g>
  );
});

export const DesertInFront = memo(function DesertInFront({
  moving = false,
  clearing,
  part,
}: DesertProps & { readonly part?: Half }) {
  return (
    <g className="desert" aria-hidden="true">
      {strewn(true, clearing, part)}
      {scenery(true, moving, clearing, part)}
    </g>
  );
});
