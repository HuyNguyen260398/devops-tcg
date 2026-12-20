import { pointsAttr, type ScreenPoint } from "@/lib/iso";
import {
  box,
  gable,
  onCylinder,
  type Block,
  type Frame,
  type Point3,
  type Poly,
} from "../kit";
import { Shape, Solid } from "../KitShapes";

// Shared pieces of Aqueduct Street, a Roman water town: travertine walls,
// low terracotta roofs and stone basins with water standing in them.

export const Shadow = ({ points }: { readonly points: Poly }) => (
  <polygon className="building-shadow" points={pointsAttr(points)} />
);

export const lineTo = (a: ScreenPoint, b: ScreenPoint) =>
  `M ${a.x} ${a.y} L ${b.x} ${b.y}`;

// A low tiled roof with eaves `overhang` wider than its block.
export const tiled = (
  frame: Frame,
  block: Block,
  {
    rise,
    axis,
    overhang = 0.08,
  }: { rise: number; axis: "u" | "v"; overhang?: number },
) =>
  gable(
    frame,
    {
      ...block,
      u: block.u - overhang,
      v: block.v - overhang,
      w: block.w + overhang * 2,
      d: block.d + overhang * 2,
    },
    { rise, axis },
  );

export function TiledRoof({
  part,
  axis,
}: {
  readonly part: ReturnType<typeof tiled>;
  readonly axis: "u" | "v";
}) {
  return (
    <>
      <Shape points={part.back} fill="aqueduct-tile" shade="top" />
      <Shape
        points={part.end}
        fill="aqueduct-travertine"
        shade={axis === "u" ? "right" : "left"}
      />
      <Shape
        points={part.front}
        fill="aqueduct-tile"
        shade={axis === "u" ? "left" : "right"}
      />
    </>
  );
}

// A stone basin with water standing just inside its rim.
export const basin = (frame: Frame, block: Block, rim = 0.07) => ({
  wall: box(frame, block),
  water: box(frame, {
    ...block,
    u: block.u + rim,
    v: block.v + rim,
    w: block.w - rim * 2,
    d: block.d - rim * 2,
  }).top,
});

export function BasinParts({
  part,
}: {
  readonly part: ReturnType<typeof basin>;
}) {
  return (
    <>
      <Solid faces={part.wall} fill="aqueduct-travertine" />
      <Shape points={part.water} fill="aqueduct-water" shade="top" />
    </>
  );
}

// An arched bay in a round wall, centred on `angle` and `half` radians to
// each side of it.
export const roundBay = (
  frame: Frame,
  wall: Point3 & { r: number },
  {
    angle,
    half,
    bottom,
    height,
  }: { angle: number; half: number; bottom: number; height: number },
): string => {
  const at = (a: number, up: number) => {
    const { x, y } = onCylinder(frame, wall, a, up);
    return `${x} ${y}`;
  };
  return `M ${at(angle - half, bottom)} L ${at(angle + half, bottom)} L ${at(angle + half, bottom + height)} Q ${at(angle, bottom + height * 1.5)} ${at(angle - half, bottom + height)} Z`;
};
