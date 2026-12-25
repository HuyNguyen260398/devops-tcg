import { pointsAttr, type ScreenPoint } from "@/lib/iso";
import {
  box,
  cylinder,
  gable,
  project,
  type Block,
  type BoxFaces,
  type Frame,
  type Point3,
  type Poly,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";

// Shared pieces of Station Street, a Victorian railway town: red brick with
// cream bands, slate, green ironwork, and the track and small engines that run
// past every door.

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

// The cream band along the top of a brick wall, a little wider than it.
export const ledge = (
  frame: Frame,
  block: Block,
  { out = 0.04, h = 0.07 }: { out?: number; h?: number } = {},
) =>
  box(frame, {
    u: block.u - out,
    v: block.v - out,
    z: (block.z ?? 0) + block.h,
    w: block.w + out * 2,
    d: block.d + out * 2,
    h,
  });

// A slate roof standing on a ledge, its eaves out over the wall.
export const slate = (
  frame: Frame,
  block: Block,
  { rise, axis }: { rise: number; axis: "u" | "v" },
) =>
  gable(
    frame,
    {
      u: block.u - 0.05,
      v: block.v - 0.05,
      z: (block.z ?? 0) + block.h + 0.07,
      w: block.w + 0.1,
      d: block.d + 0.1,
      h: 0,
    },
    { rise, axis },
  );

export function SlateParts({
  roof,
  axis,
}: {
  readonly roof: ReturnType<typeof slate>;
  readonly axis: "u" | "v";
}) {
  // The slope that faces the viewer is on the ridge's near side.
  return (
    <>
      <Shape points={roof.back} fill="railway-slate" shade="top" />
      <Shape
        points={roof.front}
        fill="railway-slate"
        shade={axis === "u" ? "left" : "right"}
      />
      <Shape
        points={roof.end}
        fill="railway-brick"
        shade={axis === "u" ? "right" : "left"}
      />
    </>
  );
}

// A round dial on a wall: a clock, seen square on to the wall it hangs on.
export const dial = (
  frame: Frame,
  { u, v, z }: Point3,
  face: "left" | "right",
  r: number,
): Poly =>
  Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const [along, up] = [Math.cos(a) * r, Math.sin(a) * r];
    return project(
      frame,
      face === "left"
        ? { u: u + along, v, z: z + up }
        : { u, v: v - along, z: z + up },
    );
  });

// A clock's two hands, at ten past ten.
export const hands = (
  frame: Frame,
  { u, v, z }: Point3,
  face: "left" | "right",
  r: number,
): string => {
  const at = (along: number, up: number): Point3 =>
    face === "left"
      ? { u: u + along * r, v, z: z + up * r }
      : { u, v: v - along * r, z: z + up * r };
  return strokes(frame, [[at(-0.45, 0.4), at(0, 0), at(0.55, 0.45)]]);
};

// A line to run along: `axis` is the way it goes and `at` the middle of it.
export interface Run {
  readonly axis: "u" | "v";
  readonly at: number;
  // Height of the railhead: on a turntable the track is off the ground.
  readonly z?: number;
}

const point = (run: Run, along: number, across: number, up: number): Point3 => {
  const z = (run.z ?? 0) + up;
  return run.axis === "u"
    ? { u: along, v: run.at + across, z }
    : { u: run.at + across, v: along, z };
};

// A box on the line, `wide` across it.
const load = (
  frame: Frame,
  run: Run,
  {
    from,
    long,
    wide,
    up,
    h,
  }: { from: number; long: number; wide: number; up: number; h: number },
): BoxFaces => {
  const { u, v, z } = point(run, from, -wide / 2, up);
  return box(frame, {
    u,
    v,
    z,
    w: run.axis === "u" ? long : wide,
    d: run.axis === "u" ? wide : long,
    h,
  });
};

export const track = (frame: Frame, run: Run, from: number, to: number) => {
  const count = Math.round((to - from) / 0.15);
  const step = (to - from) / count;
  return {
    bed: load(frame, run, { from, long: to - from, wide: 0.36, up: 0, h: 0 })
      .top,
    sleepers: strokes(
      frame,
      Array.from({ length: count }, (_, i) => {
        const along = from + step * (i + 0.5);
        return [point(run, along, -0.14, 0), point(run, along, 0.14, 0)];
      }),
    ),
    rails: strokes(
      frame,
      [-0.08, 0.08].map((across) => [
        point(run, from, across, 0),
        point(run, to, across, 0),
      ]),
    ),
  };
};

export function TrackParts({
  part,
}: {
  readonly part: ReturnType<typeof track>;
}) {
  return (
    <>
      <Shape points={part.bed} fill="railway-ballast" shade="top" />
      <g className="detail">
        <Line d={part.sleepers} className="railway-sleepers" />
        <Line d={part.rails} />
      </g>
    </>
  );
}

const WHEEL = 2.6;
const wheels = (frame: Frame, run: Run, spots: readonly number[]): string =>
  spots
    .map((along) => project(frame, point(run, along, 0.11, 0.09)))
    .map(
      ({ x, y }: ScreenPoint) =>
        `M ${x - WHEEL} ${y} a ${WHEEL} ${WHEEL} 0 1 0 ${WHEEL * 2} 0 a ${WHEEL} ${WHEEL} 0 1 0 ${-WHEEL * 2} 0 Z`,
    )
    .join(" ");

// A goods wagon: a frame on wheels and a box in its own colour.
export const wagon = (frame: Frame, run: Run, from: number, long = 0.4) => ({
  chassis: load(frame, run, { from, long, wide: 0.2, up: 0.08, h: 0.06 }),
  body: load(frame, run, { from, long, wide: 0.26, up: 0.14, h: 0.2 }),
  wheels: wheels(frame, run, [from + 0.09, from + long - 0.09]),
});

export function WagonParts({
  part,
  fill,
}: {
  readonly part: ReturnType<typeof wagon>;
  readonly fill: string;
}) {
  return (
    <>
      <Solid faces={part.chassis} fill="railway-coal" />
      <Shape d={part.wheels} fill="railway-coal" />
      <Solid faces={part.body} fill={fill} />
    </>
  );
}

// How long an engine is.
export const ENGINE = 0.72;

// A tank engine. `back` faces it the way the line comes from, not the way it
// goes. `stage` stops the building of it early: 1 is a frame on wheels, 2 has
// its boiler and 3 is finished.
export const engine = (
  frame: Frame,
  run: Run,
  from: number,
  { back = false }: { back?: boolean } = {},
) => {
  const place = (start: number, long: number) =>
    back ? from + ENGINE - start - long : from + start;
  const part = (
    start: number,
    long: number,
    wide: number,
    up: number,
    h: number,
  ) => load(frame, run, { from: place(start, long), long, wide, up, h });
  const upright = (start: number, up: number, r: number, h: number) => {
    const middle = point(run, place(start, 0), 0, up);
    return cylinder(frame, { ...middle, r, h });
  };
  return {
    back,
    chassis: part(0, ENGINE, 0.24, 0.08, 0.07),
    wheels: wheels(
      frame,
      run,
      [0.14, 0.34, 0.54].map((along) => place(along, 0)),
    ),
    boiler: part(0.26, 0.42, 0.18, 0.15, 0.17),
    cab: part(0.02, 0.25, 0.25, 0.15, 0.27),
    roof: part(-0.01, 0.31, 0.3, 0.42, 0.04),
    dome: upright(0.38, 0.32, 0.045, 0.06),
    chimney: upright(0.58, 0.32, 0.04, 0.16),
  };
};

export function EngineParts({
  part,
  fill,
  stage = 3,
}: {
  readonly part: ReturnType<typeof engine>;
  readonly fill: string;
  readonly stage?: 1 | 2 | 3;
}) {
  const cab = (
    <>
      <Solid faces={part.cab} fill={fill} />
      <Solid faces={part.roof} fill="railway-coal" />
    </>
  );
  const boiler = (
    <>
      <Solid faces={part.boiler} fill={fill} />
      {stage === 3 && (
        <>
          <Shape d={part.dome.body} fill="railway-amber" shade="right" />
          <Shape d={part.dome.top} fill="railway-amber" shade="top" />
          <Shape d={part.chimney.body} fill="railway-coal" shade="right" />
          <Shape d={part.chimney.top} fill="railway-coal" shade="top" />
        </>
      )}
    </>
  );
  // Back to front: what is further along the line is nearer the viewer.
  return (
    <>
      <Solid faces={part.chassis} fill="railway-signal" />
      <Shape d={part.wheels} fill="railway-coal" />
      {part.back && stage > 1 && boiler}
      {stage > 2 && cab}
      {!part.back && stage > 1 && boiler}
    </>
  );
}

// A semaphore: a post with a lamp and an arm that hangs level for stop and
// drops away for go. The arm reaches out towards smaller u.
export const semaphore = (
  frame: Frame,
  { u, v, z }: Point3,
  { h, clear }: { h: number; clear: boolean },
) => {
  const top = z + h;
  const drop = clear ? 0.2 : 0;
  const at = (along: number, up: number) =>
    project(frame, { u: u - along, v, z: top + up });
  return {
    post: strokes(frame, [
      [
        { u, v, z },
        { u, v, z: top },
      ],
    ]),
    arm: [
      at(-0.04, 0),
      at(0.3, -drop),
      at(0.3, -drop - 0.12),
      at(-0.04, -0.12),
    ],
  };
};
