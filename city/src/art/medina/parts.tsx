import { pointsAttr, type ScreenPoint } from "@/lib/iso";
import {
  box,
  hip,
  opening,
  parapet,
  type Block,
  type BoxFaces,
  type Frame,
  type Poly,
} from "../kit";
import { Shape, Solid } from "../Kit";

// Shared pieces of the medina: plastered flat-roofed blocks, square
// merlons along a wall head, tiled horseshoe-arched gates, and green
// glazed-tile pyramid roofs.

export interface FlatBlock {
  readonly walls: BoxFaces;
  readonly rim: BoxFaces;
  readonly roof: Poly;
}

export const flatBlock = (frame: Frame, block: Block): FlatBlock => {
  const rim = parapet(frame, block, { height: 0.08, inset: 0.06 });
  return { walls: box(frame, block), rim, roof: rim.floor };
};

export function FlatBlockParts({
  part,
  fill = "medina-plaster",
}: {
  readonly part: FlatBlock;
  readonly fill?: string;
}) {
  return (
    <>
      <Solid faces={part.walls} fill={fill} />
      <Solid faces={part.rim} fill={fill} />
      <Shape points={part.roof} fill="medina-lime" shade="top" />
    </>
  );
}

// Square merlons along a block's two visible top edges.
export const merlons = (frame: Frame, block: Block, every = 0.28) => {
  const z = (block.z ?? 0) + block.h;
  const size = 0.12;
  const count = (span: number) => Math.max(1, Math.floor(span / every));
  const front = Array.from({ length: count(block.w) }, (_, i) =>
    box(frame, {
      u: block.u + 0.04 + i * every,
      v: block.v + block.d - size,
      z,
      w: size,
      d: size,
      h: 0.14,
    }),
  );
  const side = Array.from({ length: count(block.d) - 1 }, (_, i) =>
    box(frame, {
      u: block.u + block.w - size,
      v: block.v + 0.04 + i * every,
      z,
      w: size,
      d: size,
      h: 0.14,
    }),
  );
  return [...side, ...front];
};

export function Merlons({
  parts,
  fill = "medina-plaster",
}: {
  readonly parts: readonly BoxFaces[];
  readonly fill?: string;
}) {
  return (
    <>
      {parts.map((faces) => (
        <Solid key={pointsAttr(faces.top)} faces={faces} fill={fill} />
      ))}
    </>
  );
}

// A gate on a visible face: a tile panel, a horseshoe arch in it and, if
// the gate is shut, a cedar door filling the arch.
export interface Gate {
  readonly panel: string;
  readonly arch: string;
  readonly door?: string;
}

export const gate = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  {
    at,
    width,
    height,
    shut = true,
  }: { at: number; width: number; height: number; shut?: boolean },
): Gate => {
  const rim = width * 0.16;
  const arch = (inset: number) =>
    opening(
      frame,
      block,
      face,
      {
        at: at + rim + inset,
        width: width - (rim + inset) * 2,
        bottom: 0,
        height: height - inset,
      },
      { horseshoe: true },
    );
  return {
    panel: opening(frame, block, face, {
      at,
      width,
      bottom: 0,
      height: height + width * 0.45,
    }),
    arch: arch(0),
    door: shut ? arch(0.04) : undefined,
  };
};

export function GateParts({
  part,
  tile = "medina-zellige",
}: {
  readonly part: Gate;
  readonly tile?: string;
}) {
  return (
    <>
      <Shape d={part.panel} fill={tile} />
      <Shape d={part.arch} fill="medina-earth" shade="left" />
      {part.door && <Shape d={part.door} fill="medina-cedar" shade="left" />}
    </>
  );
}

// A low pyramid roof of green glazed tile.
export const tileRoof = (frame: Frame, block: Block, rise: number) =>
  hip(frame, block, rise);

const SHADES = ["top", "top", "left", "right"] as const;

export function TileRoof({ slopes }: { readonly slopes: readonly Poly[] }) {
  return (
    <>
      {slopes.map((points, i) => (
        <Shape
          key={i}
          points={points}
          fill="medina-zellige"
          shade={SHADES[i]}
        />
      ))}
    </>
  );
}

export const Shadow = ({ points }: { readonly points: Poly }) => (
  <polygon className="building-shadow" points={pointsAttr(points)} />
);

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
