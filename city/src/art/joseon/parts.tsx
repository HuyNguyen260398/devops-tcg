import { pointsAttr } from "@/lib/iso";
import {
  box,
  cylinder,
  opening,
  project,
  type Block,
  type BoxFaces,
  type Face,
  type Frame,
  type Point3,
  type Poly,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";

// Shared pieces of Beacon Street, an old Korean town: granite plinths, white
// plaster between red posts, painted green eaves, and dark tile roofs whose
// corners lift.

export const Shadow = ({ points }: { readonly points: Poly }) => (
  <polygon className="building-shadow" points={pointsAttr(points)} />
);

// Several strokes as one path, so a row of bars costs one element.
export const strokes = (
  frame: Frame,
  lines: ReadonlyArray<readonly Point3[]>,
): string =>
  lines
    .map(
      (line) =>
        `M ${line
          .map((point) => project(frame, point))
          .map(({ x, y }) => `${x} ${y}`)
          .join(" L ")}`,
    )
    .join(" ");

export interface TileRoof {
  // The painted beam under the tiles.
  readonly eave: BoxFaces;
  // Four slopes, back to front.
  readonly slopes: readonly Poly[];
  readonly ridge: string;
}

// A tile roof over a block: its eaves reach `out` past the walls and sag
// between corners that lift, and its ridge runs along `axis`, or comes to a
// point when `peak` is set.
export const tileRoof = (
  frame: Frame,
  block: Block,
  {
    rise,
    axis = "u",
    out = 0.13,
    lift = 0.09,
    peak = false,
  }: {
    rise: number;
    axis?: "u" | "v";
    out?: number;
    lift?: number;
    peak?: boolean;
  },
): TileRoof => {
  const z = (block.z ?? 0) + block.h;
  const beam = 0.07;
  const low = z + beam;
  const [u0, v0] = [block.u - out, block.v - out];
  const [u1, v1] = [block.u + block.w + out, block.v + block.d + out];
  const [um, vm] = [(u0 + u1) / 2, (v0 + v1) / 2];
  const top = low + rise;
  // How far in from the ends the ridge stops.
  const [long, short] = axis === "u" ? [u1 - u0, v1 - v0] : [v1 - v0, u1 - u0];
  const inset = peak ? long / 2 : Math.min(short * 0.42, long * 0.4);
  const from: Point3 =
    axis === "u"
      ? { u: u0 + inset, v: vm, z: top }
      : { u: um, v: v0 + inset, z: top };
  const to: Point3 =
    axis === "u"
      ? { u: u1 - inset, v: vm, z: top }
      : { u: um, v: v1 - inset, z: top };
  const corner = (u: number, v: number): Point3 => ({ u, v, z: low + lift });
  const sag = (u: number, v: number): Point3 => ({ u, v, z: low });
  const slope = (points: readonly Point3[]): Poly =>
    points.map((point) => project(frame, point));
  // The two ridge ends a slope reaches, the same one twice at a hipped end.
  const ends = (side: "far-u" | "near-u" | "far-v" | "near-v"): Point3[] => {
    const end = side.startsWith("far") ? to : from;
    return side.endsWith(axis) ? [end] : [to, from];
  };
  return {
    eave: box(frame, {
      u: block.u - 0.04,
      v: block.v - 0.04,
      z,
      w: block.w + 0.08,
      d: block.d + 0.08,
      h: beam,
    }),
    slopes: [
      slope([
        corner(u0, v1),
        sag(u0, vm),
        corner(u0, v0),
        ...ends("near-u").reverse(),
      ]),
      slope([corner(u0, v0), sag(um, v0), corner(u1, v0), ...ends("near-v")]),
      slope([corner(u0, v1), sag(um, v1), corner(u1, v1), ...ends("far-v")]),
      slope([corner(u1, v0), sag(u1, vm), corner(u1, v1), ...ends("far-u")]),
    ],
    ridge: strokes(frame, [
      ...(peak ? [] : [[from, to]]),
      [corner(u0, v1), from],
      [corner(u1, v1), to],
      [corner(u1, v0), axis === "u" ? to : from],
    ]),
  };
};

const SHADES: readonly Face[] = ["top", "top", "left", "right"];

export function TileRoofParts({ part }: { readonly part: TileRoof }) {
  return (
    <>
      <Solid faces={part.eave} fill="joseon-eave" />
      {part.slopes.map((points, i) => (
        <Shape key={i} points={points} fill="joseon-tile" shade={SHADES[i]} />
      ))}
      <Line d={part.ridge} className="joseon-ridge" />
    </>
  );
}

// A plaster hall on a granite plinth. Each visible face is split into bays by
// red posts; `doors` names the bays, by face, that hold a lattice door.
export const hall = (
  frame: Frame,
  block: Block,
  {
    bays,
    doors = [],
    plinth = 0.12,
  }: {
    bays: { left: number; right: number };
    doors?: readonly (readonly ["left" | "right", number])[];
    plinth?: number;
  },
) => {
  const z = block.z ?? 0;
  const walls: Block = { ...block, z: z + plinth, h: block.h - plinth };
  const POST = 0.07;
  const place = (face: "left" | "right", i: number) => {
    const length = face === "left" ? block.w : block.d;
    return ((length - POST) * i) / bays[face];
  };
  const posts = (face: "left" | "right") =>
    Array.from({ length: bays[face] + 1 }, (_, i) =>
      opening(frame, walls, face, {
        at: place(face, i),
        width: POST,
        bottom: 0,
        height: walls.h,
      }),
    ).join(" ");
  return {
    plinth: box(frame, {
      u: block.u - 0.06,
      v: block.v - 0.06,
      z,
      w: block.w + 0.12,
      d: block.d + 0.12,
      h: plinth,
    }),
    walls: box(frame, walls),
    posts: { left: posts("left"), right: posts("right") },
    doors: doors.map(([face, bay]) => {
      const at = place(face, bay) + POST;
      const width = place(face, bay + 1) - at;
      return {
        face,
        leaf: opening(frame, walls, face, {
          at,
          width,
          bottom: 0,
          height: walls.h * 0.78,
        }),
        lattice: lattice(frame, walls, face, at, width),
      };
    }),
  };
};

const lattice = (
  frame: Frame,
  walls: Block,
  face: "left" | "right",
  at: number,
  width: number,
): string => {
  const z = walls.z ?? 0;
  const point = (along: number, up: number): Point3 =>
    face === "left"
      ? { u: walls.u + along, v: walls.v + walls.d, z: z + up }
      : { u: walls.u + walls.w, v: walls.v + along, z: z + up };
  const top = walls.h * 0.78;
  return strokes(frame, [
    ...[1 / 3, 2 / 3].map((t) => [
      point(at + width * t, top * 0.35),
      point(at + width * t, top),
    ]),
    ...[0.35, 0.68].map((t) => [
      point(at, top * t),
      point(at + width, top * t),
    ]),
  ]);
};

export function HallParts({
  part,
  wall = "joseon-wall",
}: {
  readonly part: ReturnType<typeof hall>;
  readonly wall?: string;
}) {
  return (
    <>
      <Solid faces={part.plinth} fill="joseon-stone" />
      <Solid faces={part.walls} fill={wall} />
      {part.doors.map(({ face, leaf }) => (
        <Shape key={leaf} d={leaf} fill="joseon-door" shade={face} />
      ))}
      <g className="detail joseon-fine">
        {part.doors.map(({ lattice: d }) => (
          <Line key={d} d={d} />
        ))}
      </g>
      <g className="joseon-fine">
        <Shape d={part.posts.left} fill="joseon-post" shade="left" />
        <Shape d={part.posts.right} fill="joseon-post" shade="right" />
      </g>
    </>
  );
}

// A round vessel or chimney pot, its rim a little darker than its mouth.
export const pot = (
  frame: Frame,
  at: Point3,
  { r, h }: { r: number; h: number },
) => cylinder(frame, { ...at, r, h });

export function PotParts({
  part,
  fill,
  mouth = "joseon-coal",
}: {
  readonly part: ReturnType<typeof pot>;
  readonly fill: string;
  readonly mouth?: string;
}) {
  return (
    <>
      <Shape d={part.body} fill={fill} shade="left" />
      <Shape d={part.top} fill={mouth} shade="top" />
    </>
  );
}

// A run of coursed stone: the joints on one visible face of a block.
export const courses = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  rows: number,
): string => {
  const z = block.z ?? 0;
  const length = face === "left" ? block.w : block.d;
  const point = (along: number, up: number): Point3 =>
    face === "left"
      ? { u: block.u + along, v: block.v + block.d, z: z + up }
      : { u: block.u + block.w, v: block.v + along, z: z + up };
  const step = block.h / rows;
  const stones = Math.max(2, Math.round(length / 0.3));
  return strokes(
    frame,
    Array.from({ length: rows }, (_, row) => [
      ...(row > 0 ? [[point(0, step * row), point(length, step * row)]] : []),
      ...Array.from({ length: stones }, (_s, i) => {
        const along = (length * (i + (row % 2 ? 0.5 : 1))) / stones;
        return along < length - 0.01
          ? [point(along, step * row), point(along, step * (row + 1))]
          : [];
      }).filter((line) => line.length > 0),
    ]).flat(),
  );
};
