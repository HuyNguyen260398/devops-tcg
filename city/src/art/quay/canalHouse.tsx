import { pointsAttr } from "@/lib/iso";
import {
  box,
  dutchGable,
  gable,
  opening,
  type Block,
  type BoxFaces,
  type Frame,
  type Poly,
} from "../kit";
import { Shape, Solid } from "../KitShapes";

// The quay's shared building: a narrow brick canal house whose front (the
// "left" face) rises above its roof as a Dutch gable, with white-framed
// windows, a green door up a stoop and a hoist beam under the gable top.
// Every quay house is one of these with its own proportions.

// Openings on a face: one row at a height, each opening's start along it.
export interface Row {
  readonly bottom: number;
  readonly height: number;
  readonly width: number;
  readonly at: readonly number[];
}

export interface CanalHouseSpec {
  readonly block: Block;
  readonly gable: {
    readonly kind: "step" | "neck";
    readonly rise: number;
    readonly steps?: number;
  };
  readonly roofRise: number;
  readonly door?: { readonly at: number; readonly width: number };
  readonly front: readonly Row[];
  readonly side?: readonly Row[];
  // A warehouse's stacked loading doors, in timber rather than glass.
  readonly loading?: readonly Row[];
}

export interface CanalHouse {
  readonly shadow: Poly;
  readonly walls: BoxFaces;
  readonly roof: { readonly back: Poly; readonly front: Poly };
  readonly gable: Poly;
  readonly door?: string;
  readonly stoop?: BoxFaces;
  readonly windows: readonly string[];
  readonly sideWindows: readonly string[];
  readonly loading: readonly string[];
  readonly hoist: BoxFaces;
  // Every outline the house's top is measured from.
  readonly outline: readonly Poly[];
}

const cut = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  rows: readonly Row[],
) =>
  rows.flatMap(({ bottom, height, width, at }) => {
    // A row above the wall head sits in the gable, on the same face.
    const inGable = bottom >= block.h;
    const wall = inGable
      ? { ...block, z: (block.z ?? 0) + block.h, h: bottom + height }
      : block;
    const lift = inGable ? bottom - block.h : bottom;
    return at.map((start) =>
      opening(frame, wall, face, { at: start, width, bottom: lift, height }),
    );
  });

export const canalHouse = (frame: Frame, spec: CanalHouseSpec): CanalHouse => {
  const { block } = spec;
  const head = (block.z ?? 0) + block.h;
  const centre = block.u + block.w / 2;
  const front = block.v + block.d;
  const walls = box(frame, block);
  const roof = gable(frame, block, { rise: spec.roofRise, axis: "v" });
  const facade = dutchGable(frame, block, spec.gable);
  const hoist = box(frame, {
    u: centre - 0.03,
    v: front,
    z: head + spec.gable.rise * 0.72,
    w: 0.06,
    d: Math.min(0.2, frame.size.rows - front),
    h: 0.06,
  });
  const stoop =
    spec.door && front + 0.16 <= frame.size.rows
      ? box(frame, {
          u: block.u + spec.door.at - 0.04,
          v: front,
          z: block.z,
          w: spec.door.width + 0.08,
          d: 0.16,
          h: 0.1,
        })
      : undefined;

  return {
    shadow: box(frame, { ...block, z: 0, h: 0 }).top,
    walls,
    roof: { back: roof.back, front: roof.front },
    gable: facade,
    door: spec.door
      ? opening(frame, block, "left", {
          at: spec.door.at,
          width: spec.door.width,
          bottom: 0.1,
          height: 0.5,
        })
      : undefined,
    stoop,
    windows: cut(frame, block, "left", spec.front),
    sideWindows: cut(frame, block, "right", spec.side ?? []),
    loading: cut(frame, block, "left", spec.loading ?? []),
    hoist,
    outline: [facade, roof.back, roof.front, hoist.top],
  };
};

// Draws one canal house's structure; the caller wraps it in the lifted
// body and adds its own parts.
export function CanalHouseParts({
  house,
  fill = "quay-brick",
}: {
  readonly house: CanalHouse;
  readonly fill?: string;
}) {
  return (
    <>
      <Solid faces={house.walls} fill={fill} />
      <Shape points={house.roof.back} fill="quay-roof" shade="top" />
      <Shape points={house.roof.front} fill="quay-roof" shade="right" />
      <Shape points={house.gable} fill={fill} shade="left" />
      {house.windows.map((d) => (
        <Shape key={d} d={d} fill="quay-trim" />
      ))}
      {house.loading.map((d) => (
        <Shape key={d} d={d} fill="quay-timber" shade="left" />
      ))}
      {house.door && <Shape d={house.door} fill="quay-shutter" shade="left" />}
      {house.stoop && <Solid faces={house.stoop} fill="quay-roof" />}
      <g className="detail">
        {house.sideWindows.map((d) => (
          <Shape key={d} d={d} fill="quay-trim" shade="right" />
        ))}
        <Solid faces={house.hoist} fill="quay-timber" />
      </g>
    </>
  );
}

export const shadowOf = (house: CanalHouse) => (
  <polygon className="building-shadow" points={pointsAttr(house.shadow)} />
);
