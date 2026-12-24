import {
  TILE_H,
  TILE_W,
  toTile,
  type Footprint,
  type ScreenPoint,
} from "@/lib/iso";
import { recorder } from "./record";

// The art kit's geometry, in plot-local units so a drawing is the same at
// every zoom and can be checked against its plot:
//
//   u  along the plot's columns, 0 at its top corner, `size.cols` at its
//      right corner (screen down-right)
//   v  along the plot's rows, 0 at its top corner, `size.rows` at its left
//      corner (screen down-left)
//   z  height, in tile heights (TILE_H screen pixels each)
//
// The viewer looks from the plot's bottom corner, so of a box it sees the
// top, the face at its far v ("left") and the face at its far u ("right").

export interface Frame {
  // Screen position of the plot's top ground corner.
  readonly origin: ScreenPoint;
  readonly size: Footprint;
}

export interface Point3 {
  readonly u: number;
  readonly v: number;
  readonly z: number;
}

export type Face = "left" | "right" | "top";

export type Poly = readonly ScreenPoint[];

export interface Block {
  readonly u: number;
  readonly v: number;
  readonly z?: number;
  // Extent along u, along v, and height.
  readonly w: number;
  readonly d: number;
  readonly h: number;
}

export interface BoxFaces {
  readonly left: Poly;
  readonly right: Poly;
  readonly top: Poly;
}

export const Z_UNIT = TILE_H;

// Small enough to forgive float noise, far too small to see.
const EPSILON = 1e-6;

export class OutOfPlotError extends Error {}

// Where in the world a plot-local point is. Only a recording asks.
const inWorld = (frame: Frame, { u, v, z = 0 }: Partial<Point3>): Point3 => {
  const { col, row } = toTile({
    x: Math.round(frame.origin.x * 1000) / 1000,
    y: Math.round(frame.origin.y * 1000) / 1000,
  });
  return { u: col + (u ?? 0), v: row + (v ?? 0), z };
};

const inRange = (value: number, max: number) =>
  value >= -EPSILON && value <= max + EPSILON;

export const project = (frame: Frame, { u, v, z }: Point3): ScreenPoint => {
  if (
    !inRange(u, frame.size.cols) ||
    !inRange(v, frame.size.rows) ||
    z < -EPSILON
  ) {
    throw new OutOfPlotError(`(${u}, ${v}, ${z}) is outside the plot`);
  }

  const at = {
    x: frame.origin.x + ((u - v) * TILE_W) / 2,
    y: frame.origin.y + ((u + v) * TILE_H) / 2 - z * Z_UNIT,
  };
  return recorder ? recorder.point(at, inWorld(frame, { u, v, z })) : at;
};

const poly = (frame: Frame, points: readonly Point3[]): Poly =>
  points.map((point) => project(frame, point));

// A cuboid: walls and a flat top.
export const box = (
  frame: Frame,
  { u, v, z = 0, w, d, h }: Block,
): BoxFaces => {
  const u1 = u + w;
  const v1 = v + d;
  const z1 = z + h;

  recorder?.block({
    kind: "box",
    ...inWorld(frame, { u, v, z }),
    w,
    d,
    h,
  });

  return {
    left: poly(frame, [
      { u, v: v1, z },
      { u: u1, v: v1, z },
      { u: u1, v: v1, z: z1 },
      { u, v: v1, z: z1 },
    ]),
    right: poly(frame, [
      { u: u1, v, z },
      { u: u1, v: v1, z },
      { u: u1, v: v1, z: z1 },
      { u: u1, v, z: z1 },
    ]),
    top: poly(frame, [
      { u, v, z: z1 },
      { u: u1, v, z: z1 },
      { u: u1, v: v1, z: z1 },
      { u, v: v1, z: z1 },
    ]),
  };
};

// The low wall around a flat roof: its outer face rises `height` above the
// block's top on both visible sides, and the roof inside it is set in by
// `inset` on every side.
export const parapet = (
  frame: Frame,
  block: Block,
  { height = 0.15, inset = 0.08 }: { height?: number; inset?: number } = {},
): BoxFaces & { readonly floor: Poly } => {
  const z = (block.z ?? 0) + block.h;
  const rim = box(frame, { ...block, z, h: height });
  const floor = box(frame, {
    u: block.u + inset,
    v: block.v + inset,
    z,
    w: block.w - inset * 2,
    d: block.d - inset * 2,
    h: 0,
  }).top;

  return { ...rim, floor };
};

// A pitched roof over a block, its ridge running along `axis`. Returns the
// two slopes and the gable end the viewer sees.
export const gable = (
  frame: Frame,
  { u, v, z = 0, w, d, h }: Block,
  { rise, axis }: { rise: number; axis: "u" | "v" },
): { readonly back: Poly; readonly front: Poly; readonly end: Poly } => {
  const base = z + h;
  const top = base + rise;
  const u1 = u + w;
  const v1 = v + d;

  recorder?.block({
    kind: "gable",
    ...inWorld(frame, { u, v, z }),
    w,
    d,
    h,
    rise,
    axis,
  });

  if (axis === "u") {
    const vm = v + d / 2;
    return {
      back: poly(frame, [
        { u, v, z: base },
        { u: u1, v, z: base },
        { u: u1, v: vm, z: top },
        { u, v: vm, z: top },
      ]),
      front: poly(frame, [
        { u, v: vm, z: top },
        { u: u1, v: vm, z: top },
        { u: u1, v: v1, z: base },
        { u, v: v1, z: base },
      ]),
      end: poly(frame, [
        { u: u1, v, z: base },
        { u: u1, v: v1, z: base },
        { u: u1, v: vm, z: top },
      ]),
    };
  }

  const um = u + w / 2;
  return {
    back: poly(frame, [
      { u, v, z: base },
      { u, v: v1, z: base },
      { u: um, v: v1, z: top },
      { u: um, v, z: top },
    ]),
    front: poly(frame, [
      { u: um, v, z: top },
      { u: um, v: v1, z: top },
      { u: u1, v: v1, z: base },
      { u: u1, v, z: base },
    ]),
    end: poly(frame, [
      { u, v: v1, z: base },
      { u: u1, v: v1, z: base },
      { u: um, v: v1, z: top },
    ]),
  };
};

// A pyramid roof: four slopes meeting at a point over the block's centre,
// listed back to front.
export const hip = (
  frame: Frame,
  { u, v, z = 0, w, d, h }: Block,
  rise: number,
): readonly Poly[] => {
  const base = z + h;
  const apex = { u: u + w / 2, v: v + d / 2, z: base + rise };
  const c = [
    { u, v, z: base },
    { u: u + w, v, z: base },
    { u: u + w, v: v + d, z: base },
    { u, v: v + d, z: base },
  ];

  recorder?.block({
    kind: "hip",
    ...inWorld(frame, { u, v, z }),
    w,
    d,
    h,
    rise,
  });

  return [
    poly(frame, [c[3], c[0], apex]),
    poly(frame, [c[0], c[1], apex]),
    poly(frame, [c[2], c[3], apex]),
    poly(frame, [c[1], c[2], apex]),
  ];
};

// An upright cylinder (a tank, a tower, a bollard) as SVG paths: the body
// with its front curve, and the top ellipse.
export const cylinder = (
  frame: Frame,
  { u, v, z = 0, r, h }: Point3 & { r: number; h: number },
): { readonly body: string; readonly top: string } => {
  // The footprint square must be in the plot, not only the centre.
  project(frame, { u: u - r, v: v - r, z });
  project(frame, { u: u + r, v: v + r, z });

  const centre = project(frame, { u, v, z });
  // A circle of radius r tiles on the iso ground is an ellipse twice as wide
  // as it is tall.
  const rx = (r * TILE_W) / Math.SQRT2;
  const ry = (r * TILE_H) / Math.SQRT2;
  const lift = h * Z_UNIT;
  const left = centre.x - rx;
  const right = centre.x + rx;
  const top = centre.y - lift;

  const body = `M ${left} ${top} L ${left} ${centre.y} A ${rx} ${ry} 0 0 0 ${right} ${centre.y} L ${right} ${top} Z`;
  const crown = `M ${left} ${top} A ${rx} ${ry} 0 1 0 ${right} ${top} A ${rx} ${ry} 0 1 0 ${left} ${top} Z`;
  recorder?.round(body, {
    kind: "cone",
    ...inWorld(frame, { u, v, z }),
    r,
    top: r,
    h,
  });
  recorder?.round(crown, {
    kind: "disc",
    ...inWorld(frame, { u, v, z: z + h }),
    r,
  });

  return { body, top: crown };
};

export interface FacePlace {
  // Where along the face, from its back edge, and how wide, both in tiles.
  readonly at: number;
  readonly width: number;
  // Height of the bottom above the block's base, and the opening's height,
  // in tile heights.
  readonly bottom: number;
  readonly height: number;
}

const faceLength = (block: Block, face: "left" | "right") =>
  face === "left" ? block.w : block.d;

// A point on one of a block's visible faces, `along` it from its back edge
// and `up` from the block's base.
const onFace = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  along: number,
  up: number,
): ScreenPoint => {
  if (!inRange(along, faceLength(block, face)) || !inRange(up, block.h)) {
    throw new OutOfPlotError(`(${along}, ${up}) is off the ${face} face`);
  }

  const z = (block.z ?? 0) + up;
  return face === "left"
    ? project(frame, { u: block.u + along, v: block.v + block.d, z })
    : project(frame, { u: block.u + block.w, v: block.v + along, z });
};

// A door, window or arch cut into a visible face. An arched opening gets a
// round head as tall as half its width allows.
const openingPath = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  { at, width, bottom, height }: FacePlace,
  {
    arch = false,
    pointed = false,
    horseshoe = false,
  }: { arch?: boolean; pointed?: boolean; horseshoe?: boolean } = {},
): string => {
  const a = onFace(frame, block, face, at, bottom);
  const b = onFace(frame, block, face, at + width, bottom);
  const c = onFace(frame, block, face, at + width, bottom + height);
  const d = onFace(frame, block, face, at, bottom + height);

  if (!arch && !pointed && !horseshoe) {
    return `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} L ${d.x} ${d.y} Z`;
  }

  if (horseshoe) {
    // A Moorish arch: the head swells past the jambs before it closes, so
    // the curve's handles reach outward along the face as well as up.
    const lift = Math.min(height, width * 0.6) * Z_UNIT;
    const out = { x: (c.x - d.x) * 0.3, y: (c.y - d.y) * 0.3 };
    return `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} C ${c.x + out.x} ${c.y + out.y - lift} ${d.x - out.x} ${d.y - out.y - lift} ${d.x} ${d.y} Z`;
  }

  if (pointed) {
    // Two curves meet at a point above the middle: a Persian arch.
    const rise = Math.min(height, width * 0.7) * Z_UNIT;
    const apex = { x: (c.x + d.x) / 2, y: (c.y + d.y) / 2 - rise };
    return `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} Q ${c.x} ${c.y - rise * 0.7} ${apex.x} ${apex.y} Q ${d.x} ${d.y - rise * 0.7} ${d.x} ${d.y} Z`;
  }

  // The arch's control point sits above the middle of the head.
  const lift = Math.min(height, width / 2) * Z_UNIT;
  const midX = (c.x + d.x) / 2;
  const midY = (c.y + d.y) / 2 - lift;
  return `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} Q ${midX} ${midY} ${d.x} ${d.y} Z`;
};

export const opening = (
  ...[frame, block, face, place, head]: Parameters<typeof openingPath>
): string => {
  const d = openingPath(frame, block, face, place, head);
  recorder?.opening(d, place);
  return d;
};

// A straight outside stair climbing a visible face from `from` to `to`
// along it, rising the face's full height. Returns the stair's stepped
// side against the wall and the tread lines.
export const stair = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  { from, to, steps }: { from: number; to: number; steps: number },
): { readonly side: Poly; readonly treads: readonly string[] } => {
  const foot = onFace(frame, block, face, from, 0);
  const under = onFace(frame, block, face, to, 0);
  const at = (i: number) => from + ((to - from) * i) / steps;
  const profile = Array.from({ length: steps }, (_, i) => [
    onFace(frame, block, face, at(i), (block.h * (i + 1)) / steps),
    onFace(frame, block, face, at(i + 1), (block.h * (i + 1)) / steps),
  ]).flat();

  const treads = Array.from({ length: steps - 1 }, (_, i) => {
    const t = (i + 1) / steps;
    const p = onFace(frame, block, face, from + (to - from) * t, block.h * t);
    const q = onFace(frame, block, face, from + (to - from) * t, 0);
    return `M ${p.x} ${p.y} L ${q.x} ${q.y}`;
  });

  return { side: [foot, ...profile, under], treads };
};

// A sloping canvas or timber awning over a face, sticking out `depth` tiles
// and dropping `drop` tile heights at its outer edge.
export const awning = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  {
    at,
    width,
    up,
    depth,
    drop,
  }: { at: number; width: number; up: number; depth: number; drop: number },
): Poly => {
  const z = (block.z ?? 0) + up;
  const zOut = z - drop;

  if (face === "left") {
    const v = block.v + block.d;
    return poly(frame, [
      { u: block.u + at, v, z },
      { u: block.u + at + width, v, z },
      { u: block.u + at + width, v: v + depth, z: zOut },
      { u: block.u + at, v: v + depth, z: zOut },
    ]);
  }

  const u = block.u + block.w;
  return poly(frame, [
    { u, v: block.v + at, z },
    { u, v: block.v + at + width, z },
    { u: u + depth, v: block.v + at + width, z: zOut },
    { u: u + depth, v: block.v + at, z: zOut },
  ]);
};

// A small boat's hull, lying along u with its bow at the far end. Its
// gunwale is `beam` wide and stands `freeboard` above the water at `z`;
// the bow rises `sheer` higher. Returns the side the viewer sees (the
// far-v side), the deck inside the gunwale, and the stripe under it.
export const hull = (
  frame: Frame,
  {
    u,
    v,
    z = 0,
    length,
    beam,
    freeboard,
    sheer,
  }: {
    u: number;
    v: number;
    z?: number;
    length: number;
    beam: number;
    freeboard: number;
    sheer: number;
  },
): { readonly side: string; readonly deck: Poly; readonly stripe: string } => {
  const deckZ = z + freeboard;
  const bowZ = deckZ + sheer;
  const sternU = u;
  const bowU = u + length;
  const near = v + beam;
  const mid = v + beam / 2;

  // The keel runs shorter than the gunwale, so the bow and stern rake.
  const keelStern = project(frame, { u: sternU + length * 0.08, v: near, z });
  const keelBow = project(frame, { u: bowU - length * 0.18, v: near, z });
  const gunStern = project(frame, { u: sternU, v: near, z: deckZ });
  const gunMid = project(frame, { u: u + length * 0.55, v: near, z: deckZ });
  const stem = project(frame, { u: bowU, v: mid, z: bowZ });
  const stripeZ = deckZ - freeboard * 0.3;
  const stripeStern = project(frame, {
    u: sternU + length * 0.02,
    v: near,
    z: stripeZ,
  });
  const stripeBow = project(frame, {
    u: bowU - length * 0.06,
    v: near,
    z: stripeZ + sheer * 0.6,
  });

  const deck = poly(frame, [
    { u: sternU, v, z: deckZ },
    { u: u + length * 0.55, v, z: deckZ },
    { u: bowU, v: mid, z: bowZ },
    { u: u + length * 0.55, v: near, z: deckZ },
    { u: sternU, v: near, z: deckZ },
  ]);

  return {
    side: `M ${gunStern.x} ${gunStern.y} L ${keelStern.x} ${keelStern.y} L ${keelBow.x} ${keelBow.y} Q ${stem.x} ${(keelBow.y + stem.y) / 2} ${stem.x} ${stem.y} Q ${(gunMid.x + stem.x) / 2} ${gunMid.y} ${gunMid.x} ${gunMid.y} Z`,
    deck,
    stripe: `M ${stripeStern.x} ${stripeStern.y} Q ${(stripeStern.x + stripeBow.x) / 2} ${stripeStern.y} ${stripeBow.x} ${stripeBow.y}`,
  };
};

export const frameOf = (
  ground: readonly [ScreenPoint, ScreenPoint, ScreenPoint, ScreenPoint],
  size: Footprint,
): Frame => ({ origin: ground[0], size });

// How far a drawing rises above its plot's top ground corner, in screen
// pixels: what an art entry reports as its `top`, so the label clears it.
export const riseOf = (frame: Frame, shapes: readonly Poly[]): number =>
  frame.origin.y - Math.min(frame.origin.y, ...shapes.flat().map(({ y }) => y));

export const plotFrame = (building: {
  readonly ground: readonly [
    ScreenPoint,
    ScreenPoint,
    ScreenPoint,
    ScreenPoint,
  ];
  readonly placement: { readonly footprint: Footprint };
}): Frame => frameOf(building.ground, building.placement.footprint);

// A point on an upright cylinder's wall, `angle` radians round from the
// viewer's right (0) through the front (PI / 2) to the left (PI), at
// height `z`. Only the front half (0..PI) faces the viewer.
export const onCylinder = (
  frame: Frame,
  { u, v, z = 0, r }: Point3 & { r: number },
  angle: number,
  up: number,
): ScreenPoint => {
  const centre = project(frame, { u, v, z });
  const rx = (r * TILE_W) / Math.SQRT2;
  const ry = (r * TILE_H) / Math.SQRT2;

  return {
    x: centre.x + rx * Math.cos(angle),
    y: centre.y + ry * Math.sin(angle) - up * Z_UNIT,
  };
};

// An ellipse on the ground (or at height z) as a closed path: a round
// roof, a courtyard, a well's mouth.
export const ring = (
  frame: Frame,
  { u, v, z = 0, r }: Point3 & { r: number },
): string => {
  project(frame, { u: u - r, v: v - r, z });
  project(frame, { u: u + r, v: v + r, z });
  const c = project(frame, { u, v, z });
  const rx = (r * TILE_W) / Math.SQRT2;
  const ry = (r * TILE_H) / Math.SQRT2;

  const d = `M ${c.x - rx} ${c.y} A ${rx} ${ry} 0 1 0 ${c.x + rx} ${c.y} A ${rx} ${ry} 0 1 0 ${c.x - rx} ${c.y} Z`;
  recorder?.round(d, { kind: "disc", ...inWorld(frame, { u, v, z }), r });
  return d;
};

// A round crown seen from anywhere: a circle on screen, as wide as a ring of
// the same radius, centred at height `z`.
export const ball = (
  frame: Frame,
  { u, v, z = 0, r }: Point3 & { r: number },
): string => {
  project(frame, { u: u - r, v: v - r, z });
  project(frame, { u: u + r, v: v + r, z });
  const c = project(frame, { u, v, z });
  const radius = (r * TILE_W) / Math.SQRT2;

  const d = `M ${c.x - radius} ${c.y} A ${radius} ${radius} 0 1 0 ${c.x + radius} ${c.y} A ${radius} ${radius} 0 1 0 ${c.x - radius} ${c.y} Z`;
  recorder?.round(d, { kind: "ball", ...inWorld(frame, { u, v, z }), r });
  return d;
};

// A Dutch house front rising above its roof on the visible "left" face
// (far v): a stepped gable climbs in `steps` risers to a flat cap, and a
// neck gable has sloping shoulders, an upright neck and a small pediment.
// The wall polygon covers the roof's end, so draw it after the roof.
export const dutchGable = (
  frame: Frame,
  { u, v, z = 0, w, d, h }: Block,
  {
    kind,
    rise,
    steps = 3,
  }: { kind: "step" | "neck"; rise: number; steps?: number },
): Poly => {
  const base = z + h;
  const face = v + d;
  const at = (x: number, up: number) =>
    project(frame, { u: u + x, v: face, z: base + up });

  if (kind === "neck") {
    const neck = w * 0.18;
    const shoulder = rise * 0.45;
    const pediment = rise * 0.18;
    return [
      at(0, 0),
      at(0, rise * 0.12),
      at(w / 2 - neck, shoulder),
      at(w / 2 - neck, rise - pediment),
      at(w / 2, rise),
      at(w / 2 + neck, rise - pediment),
      at(w / 2 + neck, shoulder),
      at(w, rise * 0.12),
      at(w, 0),
    ];
  }

  const cap = w * 0.12;
  const run = (w / 2 - cap) / steps;
  const riser = rise / (steps + 1);
  const rungs = Array.from({ length: steps }, (_, i) => i);

  return [
    at(0, 0),
    ...rungs.flatMap((i) => [
      at(i * run, (i + 1) * riser),
      at((i + 1) * run, (i + 1) * riser),
    ]),
    at(steps * run, rise),
    at(w - steps * run, rise),
    ...rungs.flatMap((i) => {
      const k = steps - i;
      return [at(w - k * run, k * riser), at(w - (k - 1) * run, k * riser)];
    }),
    at(w, 0),
  ];
};

// A tapering round tower (a smock mill's body) from radius `r` at `z` to
// `top` at `z + h`, as one closed path: both sides and the front curve at
// the foot and the head, sampled along the front half of each ring.
export const taper = (
  frame: Frame,
  { u, v, z = 0, r, h, top }: Point3 & { r: number; h: number; top: number },
): string => {
  project(frame, { u: u - r, v: v - r, z });
  project(frame, { u: u + r, v: v + r, z });
  const SAMPLES = 8;
  const arc = (radius: number, up: number) =>
    Array.from({ length: SAMPLES + 1 }, (_, i) =>
      onCylinder(frame, { u, v, z, r: radius }, (Math.PI * i) / SAMPLES, up),
    );
  const foot = arc(r, 0);
  const head = arc(top, h).reverse();
  const d = `M ${[...foot, ...head].map(({ x, y }) => `${x} ${y}`).join(" L ")} Z`;
  recorder?.round(d, {
    kind: "cone",
    ...inWorld(frame, { u, v, z }),
    r,
    top,
    h,
  });
  return d;
};

// A low dome on a round base of radius `r` at height `z`, rising `rise`
// tile heights: its silhouette over the top and the front half of its
// base ring, as one closed path. `point` (0..1) draws the crown up into a
// slight point, as Persian brick domes are.
export const dome = (
  frame: Frame,
  {
    u,
    v,
    z = 0,
    r,
    rise,
    point = 0,
  }: Point3 & { r: number; rise: number; point?: number },
): string => {
  project(frame, { u: u - r, v: v - r, z });
  project(frame, { u: u + r, v: v + r, z });
  const SAMPLES = 12;
  const centre = project(frame, { u, v, z });
  const rx = (r * TILE_W) / Math.SQRT2;
  const ry = (r * TILE_H) / Math.SQRT2;
  const height = rise * Z_UNIT;
  const steps = Array.from(
    { length: SAMPLES + 1 },
    (_, i) => (Math.PI * i) / SAMPLES,
  );
  // Over the top, right to left; a pointed crown narrows near the apex.
  const crown = steps.map((t) => ({
    x: centre.x + rx * Math.cos(t) * (1 - point * Math.sin(t) ** 6 * 0.25),
    y: centre.y - height * Math.sin(t) ** (1 - point * 0.4),
  }));
  // Back along the front of the base, left to right.
  const base = steps.map((t) => ({
    x: centre.x - rx * Math.cos(t),
    y: centre.y + ry * Math.sin(t),
  }));
  const d = `M ${[...crown, ...base].map(({ x, y }) => `${x} ${y}`).join(" L ")} Z`;
  recorder?.round(d, { kind: "dome", ...inWorld(frame, { u, v, z }), r, rise });
  return d;
};

const isPoint = (value: unknown): value is ScreenPoint =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as ScreenPoint).x === "number" &&
  typeof (value as ScreenPoint).y === "number";

// Every polygon anywhere in a building's geometry, so its top can be
// measured from everything it draws rather than from a hand-picked part.
export const polysIn = (value: unknown): Poly[] => {
  if (Array.isArray(value)) {
    return value.length > 0 && value.every(isPoint)
      ? [value as Poly]
      : value.flatMap(polysIn);
  }
  if (typeof value === "object" && value !== null) {
    return Object.values(value).flatMap(polysIn);
  }
  return [];
};
