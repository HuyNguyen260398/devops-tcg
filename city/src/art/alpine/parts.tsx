import { pointsAttr, type ScreenPoint } from "@/lib/iso";
import {
  box,
  hip,
  project,
  type Block,
  type BoxFaces,
  type Frame,
  type Poly,
} from "../kit";
import { Shape, Solid, type Token } from "../KitShapes";

// Shared pieces of the Alpine refuge: chalets with a stone ground floor,
// dark timber above and a wide, low shingle roof that carries its snow, held
// down with stones.

interface ChaletOptions {
  // Height of the ridge over the wall tops.
  readonly rise: number;
  // The way the ridge runs. "v" shows its gable on the left face, "u" on
  // the right.
  readonly axis: "u" | "v";
  readonly overhang?: number;
  // Height of the stone ground floor.
  readonly stone?: number;
  // How many stones hold the roof down.
  readonly weights?: number;
}

export interface Chalet {
  readonly base: BoxFaces;
  readonly walls: BoxFaces;
  readonly gable: Poly;
  readonly far: Poly;
  readonly near: Poly;
  readonly fascia: readonly Poly[];
  readonly snow: readonly Poly[];
  readonly stones: readonly BoxFaces[];
}

const THICK = 0.07;
// How far down each slope the snow lies, from the ridge.
const SNOW = 0.42;

export const chalet = (
  frame: Frame,
  block: Block,
  { rise, axis, overhang = 0.16, stone = 0.22, weights = 3 }: ChaletOptions,
): Chalet => {
  const z = block.z ?? 0;
  const head = z + block.h;
  // `along` the ridge and `across` it, whichever way the ridge runs.
  const start = axis === "v" ? block.v : block.u;
  const length = axis === "v" ? block.d : block.w;
  const side = axis === "v" ? block.u : block.v;
  const width = axis === "v" ? block.w : block.d;
  const at = (along: number, across: number, up: number) =>
    project(
      frame,
      axis === "v"
        ? { u: across, v: along, z: up }
        : { u: along, v: across, z: up },
    );

  const mid = side + width / 2;
  const slope = rise / (width / 2);
  const ridge = head + rise + THICK;
  const back = start - overhang;
  const front = start + length + overhang;
  // Height of the roof's upper surface, `out` across from the ridge.
  const roofAt = (out: number) => ridge - slope * Math.abs(out);
  const reach = width / 2 + overhang;
  const plane = (sign: 1 | -1, from: number, to: number): Poly => [
    at(back, mid + sign * from, roofAt(from)),
    at(front, mid + sign * from, roofAt(from)),
    at(front, mid + sign * to, roofAt(to)),
    at(back, mid + sign * to, roofAt(to)),
  ];
  const edge = (sign: 1 | -1): Poly => [
    at(front, mid, ridge),
    at(front, mid + sign * reach, roofAt(reach)),
    at(front, mid + sign * reach, roofAt(reach) - THICK),
    at(front, mid, ridge - THICK),
  ];
  const stoneAt = (along: number): BoxFaces => {
    const across = mid + reach * 0.74;
    const size = 0.1;
    return box(frame, {
      u: (axis === "v" ? across : along) - size / 2,
      v: (axis === "v" ? along : across) - size / 2,
      z: roofAt(reach * 0.74),
      w: size,
      d: size,
      h: 0.06,
    });
  };

  return {
    base: box(frame, { ...block, h: Math.min(stone, block.h) }),
    walls: box(frame, { ...block, z: z + stone, h: block.h - stone }),
    gable: [
      at(start + length, side, head),
      at(start + length, side + width, head),
      at(start + length, mid, head + rise),
    ],
    far: plane(-1, 0, reach),
    near: plane(1, 0, reach),
    fascia: [
      edge(-1),
      edge(1),
      [
        at(back, mid + reach, roofAt(reach)),
        at(front, mid + reach, roofAt(reach)),
        at(front, mid + reach, roofAt(reach) - THICK),
        at(back, mid + reach, roofAt(reach) - THICK),
      ],
    ],
    snow: [plane(-1, 0, reach * SNOW), plane(1, 0, reach * SNOW)],
    stones: Array.from({ length: weights }, (_, i) =>
      stoneAt(back + ((front - back) * (i + 0.6)) / (weights + 0.2)),
    ),
  };
};

// The walls first, then the roof: anything on the gable wall (a door, a
// clock) goes between the two as `children`, under the eaves.
export function ChaletParts({
  part,
  axis,
  wall = "alpine-larch",
  roof = "alpine-shingle",
  snow = "alpine-snow",
  children,
}: {
  readonly part: Chalet;
  readonly axis: "u" | "v";
  readonly wall?: Token;
  readonly roof?: Token;
  readonly snow?: Token;
  readonly children?: React.ReactNode;
}) {
  const gableFace = axis === "v" ? "left" : "right";
  const eaveFace = axis === "v" ? "right" : "left";
  return (
    <>
      <Solid faces={part.base} fill="alpine-stone" />
      <Solid faces={part.walls} fill={wall} />
      <Shape points={part.gable} fill={wall} shade={gableFace} />
      {children}
      <Shape points={part.far} fill={roof} shade="top" />
      <Shape points={part.near} fill={roof} shade={eaveFace} />
      {part.snow.map((points, i) => (
        <Shape
          key={i}
          points={points}
          fill={snow}
          shade={i === 0 ? "top" : eaveFace}
        />
      ))}
      {part.fascia.map((points, i) => (
        <Shape
          key={i}
          points={points}
          fill="alpine-timber"
          shade={i === 2 ? eaveFace : gableFace}
        />
      ))}
      <g className="detail">
        {part.stones.map((faces, i) => (
          <Solid key={i} faces={faces} fill="alpine-stone" />
        ))}
      </g>
    </>
  );
}

// A round thing standing upright against a visible face: a clock's dial, a
// mill's wheel. `u`, `v`, `z` is its centre; `spoke` finds a point on it, with
// 0 at the top and turning clockwise.
export const disc = (
  frame: Frame,
  face: "left" | "right",
  { u, v, z, r }: { u: number; v: number; z: number; r: number },
) => {
  const spoke = (turn: number, reach = 1) => {
    const across = Math.sin(turn * Math.PI * 2) * r * reach;
    // Along the right face, v falls from left to right.
    return project(frame, {
      u: face === "left" ? u + across : u,
      v: face === "left" ? v : v - across,
      z: z + Math.cos(turn * Math.PI * 2) * r * reach,
    });
  };
  const rim = (reach = 1): Poly =>
    Array.from({ length: 20 }, (_, i) => spoke(i / 20, reach));
  return { rim, spoke };
};

export const lineTo = (a: ScreenPoint, b: ScreenPoint) =>
  `M ${a.x} ${a.y} L ${b.x} ${b.y}`;

// A tower's pointed roof, its upper half white with snow.
export const spire = (frame: Frame, block: Block, rise: number) => ({
  roof: hip(frame, block, rise),
  snow: hip(
    frame,
    {
      u: block.u + block.w / 4,
      v: block.v + block.d / 4,
      z: (block.z ?? 0) + block.h + rise / 2,
      w: block.w / 2,
      d: block.d / 2,
      h: 0,
    },
    rise / 2,
  ),
});

const HIP_SHADES = ["top", "top", "left", "right"] as const;

export function SpireParts({
  part,
}: {
  readonly part: ReturnType<typeof spire>;
}) {
  return (
    <>
      {part.roof.map((points, i) => (
        <Shape
          key={`roof-${i}`}
          points={points}
          fill="alpine-shingle"
          shade={HIP_SHADES[i]}
        />
      ))}
      {part.snow.map((points, i) => (
        <Shape
          key={`snow-${i}`}
          points={points}
          fill="alpine-snow"
          shade={HIP_SHADES[i]}
        />
      ))}
    </>
  );
}

export const Shadow = ({ points }: { readonly points: Poly }) => (
  <polygon className="building-shadow" points={pointsAttr(points)} />
);
