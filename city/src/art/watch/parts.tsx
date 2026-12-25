import type { ReactNode } from "react";
import {
  box,
  gable,
  opening,
  type Block,
  type BoxFaces,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import { recorder } from "../record";

// Shared pieces of Watch Corners. Its buildings come from seven cultures, so
// they share only what World Street's do: shadows, ledges and strokes, which
// live there. This adds rows of windows, a pitched roof, and a thinner
// outline for small things.
export { ledge, lineThrough, Shadow, strokes } from "../world/parts";

export const Fine = ({ children }: { readonly children: ReactNode }) => (
  <g className="detail watch-fine">{children}</g>
);

// A grid of equal openings on one face: `ats` along it, `bottoms` up it.
export const windows = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  {
    ats,
    bottoms,
    width,
    height,
  }: {
    ats: readonly number[];
    bottoms: readonly number[];
    width: number;
    height: number;
  },
  arch = false,
): readonly string[] =>
  bottoms.flatMap((bottom) =>
    ats.map((at) =>
      opening(frame, block, face, { at, width, bottom, height }, { arch }),
    ),
  );

// Openings of one paint on one face share a path, so panning redraws fewer
// shapes. A recording takes them one at a time, to cut each into its wall.
export function Openings({
  all,
  fill,
  shade,
}: {
  readonly all: readonly string[];
  readonly fill: string;
  readonly shade: "left" | "right";
}) {
  return (
    <>
      {(recorder ? all : [all.join(" ")]).map((d) => (
        <Shape key={d} d={d} fill={fill} shade={shade} />
      ))}
    </>
  );
}

// A course of stone round a wall, standing just proud of it. Only its two
// fronts are drawn: its top would hide the foot of the wall above.
export function Course({
  faces,
  fill,
}: {
  readonly faces: BoxFaces;
  readonly fill: string;
}) {
  return (
    <>
      <Shape points={faces.left} fill={fill} shade="left" />
      <Shape points={faces.right} fill={fill} shade="right" />
    </>
  );
}

export interface Pitched {
  readonly axis: "u" | "v";
  readonly eave: ReturnType<typeof box>;
  readonly roof: ReturnType<typeof gable>;
}

// A pitched roof with its eaves out past the walls.
export const pitched = (
  frame: Frame,
  block: Block,
  { rise, axis, out = 0.06 }: { rise: number; axis: "u" | "v"; out?: number },
): Pitched => {
  const wide: Block = {
    u: block.u - out,
    v: block.v - out,
    z: (block.z ?? 0) + block.h,
    w: block.w + out * 2,
    d: block.d + out * 2,
    h: 0.05,
  };
  return {
    axis,
    eave: box(frame, wide),
    roof: gable(frame, wide, { rise, axis }),
  };
};

export function PitchedParts({
  part: { axis, eave, roof },
  fill,
  end,
}: {
  readonly part: Pitched;
  readonly fill: string;
  readonly end: string;
}) {
  return (
    <>
      <Solid faces={eave} fill={fill} />
      <Shape
        points={roof.back}
        fill={fill}
        shade={axis === "u" ? "right" : "left"}
      />
      <Shape
        points={roof.end}
        fill={end}
        shade={axis === "u" ? "right" : "left"}
      />
      <Shape
        points={roof.front}
        fill={fill}
        shade={axis === "u" ? "top" : "right"}
      />
    </>
  );
}
