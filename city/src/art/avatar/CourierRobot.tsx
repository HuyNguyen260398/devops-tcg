import { box, cylinder, opening, type Block, type Frame } from "../kit";
import { Shape, Solid } from "../Kit";

// The courier robot: the city's only walker. A boxy little robot with a
// parcel on its back, a lamp on an antenna and two wheels, drawn on one
// road tile whose top corner sits at the origin. The walker moves it with a
// transform, so the drawing itself never changes as it travels.
//
// It faces along one of the grid's four directions, named for where that
// points on screen. Facing se or sw, its face is on a side the viewer sees;
// facing nw or ne, the viewer sees its back and the parcel.
export type Facing = "se" | "sw" | "nw" | "ne";

export const FACINGS: readonly Facing[] = ["se", "sw", "nw", "ne"];

// One tile step in each facing, in grid columns and rows.
export const STEP: Record<
  Facing,
  { readonly col: number; readonly row: number }
> = {
  se: { col: 1, row: 0 },
  sw: { col: 0, row: 1 },
  nw: { col: -1, row: 0 },
  ne: { col: 0, row: -1 },
};

const FRAME: Frame = { origin: { x: 0, y: 0 }, size: { cols: 1, rows: 1 } };
const MID = 0.5;

// A block centred `along` the facing and `across` it from the tile's
// middle, `long` deep along the facing and `wide` across it.
const part = (
  facing: Facing,
  {
    along = 0,
    across = 0,
    long,
    wide,
    z,
    h,
  }: {
    along?: number;
    across?: number;
    long: number;
    wide: number;
    z: number;
    h: number;
  },
): Block => {
  const { col, row } = STEP[facing];
  const onU = col !== 0;
  const sign = col + row;
  const cu = MID + (onU ? along * sign : across);
  const cv = MID + (onU ? across : along * sign);
  const w = onU ? long : wide;
  const d = onU ? wide : long;
  return { u: cu - w / 2, v: cv - d / 2, z, w, d, h };
};

// How far a block's middle sits towards the viewer: draw order within the
// robot, back to front.
const nearness = ({ u, v, w, d }: Block) => u + w / 2 + v + d / 2;

const BODY = { long: 0.34, wide: 0.38, z: 0.1, h: 0.4 };
const HEAD = { long: 0.3, wide: 0.32, z: 0.5, h: 0.24 };
const PARCEL = { along: -0.25, long: 0.18, wide: 0.3, z: 0.18, h: 0.38 };
const WHEEL = { long: 0.26, wide: 0.07, z: 0, h: 0.2 };
const ANTENNA = 0.26;

// The face of a block that looks along the facing, if the viewer sees it.
const frontFace = (facing: Facing): "left" | "right" | null =>
  facing === "se" ? "right" : facing === "sw" ? "left" : null;
// The face that looks the other way, if the viewer sees it.
const backFace = (facing: Facing): "left" | "right" | null =>
  facing === "nw" ? "right" : facing === "ne" ? "left" : null;

export function CourierRobot({ facing }: { readonly facing: Facing }) {
  const body = part(facing, BODY);
  const head = part(facing, HEAD);
  const parcel = part(facing, PARCEL);
  const wheels = [-1, 1]
    .map((side) => part(facing, { ...WHEEL, across: side * 0.23 }))
    .sort((a, b) => nearness(a) - nearness(b));
  const front = frontFace(facing);
  const back = backFace(facing);

  const top = (head.z ?? 0) + head.h;
  const antenna = { u: MID, v: MID };
  const stalk = cylinder(FRAME, { ...antenna, z: top, r: 0.015, h: ANTENNA });
  const lamp = cylinder(FRAME, {
    ...antenna,
    z: top + ANTENNA,
    r: 0.05,
    h: 0.07,
  });
  const shadow = cylinder(FRAME, { u: MID, v: MID, z: 0, r: 0.3, h: 0 }).top;

  // Eyes and a chest panel on the face, if it is turned to the viewer; tape
  // across the parcel, if that is.
  const eyes = front
    ? [0.07, 0.19].map((at) =>
        opening(FRAME, head, front, {
          at,
          width: 0.06,
          bottom: 0.08,
          height: 0.09,
        }),
      )
    : [];
  const panel = front
    ? opening(FRAME, body, front, {
        at: 0.1,
        width: 0.18,
        bottom: 0.12,
        height: 0.16,
      })
    : null;
  const tape = back
    ? opening(FRAME, parcel, back, {
        at: 0.13,
        width: 0.04,
        bottom: 0,
        height: 0.38,
      })
    : null;

  const parcelBehind = nearness(parcel) < nearness(body);
  const parcelArt = (
    <g className="robot-parcel">
      <Solid faces={box(FRAME, parcel)} fill="parcel" />
      {tape ? <Shape d={tape} fill="parcel-tape" className="detail" /> : null}
    </g>
  );

  return (
    <g className="courier-robot" data-facing={facing}>
      <Shape d={shadow} fill="shadow" className="robot-shadow" />
      <Solid faces={box(FRAME, wheels[0])} fill="robot-tyre" />
      <g className="robot-bob">
        {parcelBehind ? parcelArt : null}
        <Solid faces={box(FRAME, body)} fill="robot-shell" />
        {panel ? (
          <Shape d={panel} fill="robot-trim" className="detail" />
        ) : null}
        <Solid faces={box(FRAME, head)} fill="robot-shell" top="robot-trim" />
        {eyes.length ? (
          <g className="detail">
            {eyes.map((d) => (
              <Shape key={d} d={d} fill="ink" className="robot-eye" />
            ))}
          </g>
        ) : null}
        {parcelBehind ? null : parcelArt}
        <Shape d={stalk.body} fill="robot-trim" />
        <g className="robot-lamp">
          <Shape d={lamp.body} fill="robot-lamp" />
          <Shape d={lamp.top} fill="robot-lamp" shade="top" />
        </g>
      </g>
      <Solid faces={box(FRAME, wheels[1])} fill="robot-tyre" />
    </g>
  );
}
