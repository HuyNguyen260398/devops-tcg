import { pointsAttr, type ScreenPoint } from "@/lib/iso";
import {
  box,
  project,
  type Block,
  type Frame,
  type Point3,
  type Poly,
} from "../kit";
import { Line, Shape } from "../KitShapes";

// Shared pieces of World Street. Its buildings come from four cultures, so
// they share no walls or roofs, only shadows, ledges and what grows outside.

export const Shadow = ({ points }: { readonly points: Poly }) => (
  <polygon className="building-shadow" points={pointsAttr(points)} />
);

export const lineThrough = (points: readonly ScreenPoint[]) =>
  `M ${points.map(({ x, y }) => `${x} ${y}`).join(" L ")}`;

// Several strokes as one path, so a row of bars costs one element.
export const strokes = (
  frame: Frame,
  lines: ReadonlyArray<readonly Point3[]>,
): string =>
  lines
    .map((line) => lineThrough(line.map((point) => project(frame, point))))
    .join(" ");

// The band along the top of a wall, a little wider than the wall.
export const ledge = (
  frame: Frame,
  block: Block,
  { out = 0.05, h = 0.08 }: { out?: number; h?: number } = {},
) =>
  box(frame, {
    u: block.u - out,
    v: block.v - out,
    z: (block.z ?? 0) + block.h,
    w: block.w + out * 2,
    d: block.d + out * 2,
    h,
  });

// A palm: a leaning trunk and a crown of drooping leaves.
const LEAVES = [
  [-0.34, -0.12],
  [0.34, -0.12],
  [-0.3, 0.16],
  [0.3, 0.16],
] as const;

export const palm = (
  frame: Frame,
  { u, v, h }: { u: number; v: number; h: number },
) => {
  const foot = project(frame, { u, v, z: 0 });
  const head = project(frame, { u, v, z: h });
  const lean = 3;
  const crown = { x: head.x + lean, y: head.y };
  return {
    trunk: `M ${foot.x - 2.5} ${foot.y} Q ${foot.x - 1} ${(foot.y + head.y) / 2} ${crown.x - 1.5} ${crown.y} L ${crown.x + 1.5} ${crown.y} Q ${foot.x + 3} ${(foot.y + head.y) / 2} ${foot.x + 2.5} ${foot.y} Z`,
    // Each leaf arches up out of the crown and down to its tip.
    leaves: LEAVES.map(([across, up]) => {
      const tip = { x: crown.x + across * 48, y: crown.y - up * 32 + 5 };
      const mid = (crown.x + tip.x) / 2;
      const arch = Math.min(crown.y, tip.y) - 2;
      return `M ${crown.x} ${crown.y} Q ${mid} ${arch - 9} ${tip.x} ${tip.y} Q ${mid} ${arch + 5} ${crown.x} ${crown.y} Z`;
    }).join(" "),
  };
};

export function PalmParts({
  part,
}: {
  readonly part: ReturnType<typeof palm>;
}) {
  return (
    <>
      <Shape d={part.trunk} fill="world-timber" shade="right" />
      <Shape d={part.leaves} fill="world-leaf" />
    </>
  );
}

// A flag on a pole, flying towards the right.
export const flag = (
  frame: Frame,
  { u, v, z = 0, h }: { u: number; v: number; z?: number; h: number },
) => {
  const foot = project(frame, { u, v, z });
  const head = project(frame, { u, v, z: z + h });
  return {
    pole: lineThrough([foot, head]),
    cloth: `M ${head.x} ${head.y} Q ${head.x + 6} ${head.y - 2} ${head.x + 15} ${head.y + 5} L ${head.x} ${head.y + 10} Z`,
  };
};

export function FlagParts({
  part,
  fill,
}: {
  readonly part: ReturnType<typeof flag>;
  readonly fill: string;
}) {
  return (
    <>
      <Line d={part.pole} />
      <Shape d={part.cloth} fill={fill} />
    </>
  );
}
