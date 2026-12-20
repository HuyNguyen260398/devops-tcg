import { memo } from "react";
import { footprintCorners, type Footprint } from "@/lib/iso";
import type { Facing } from "@/lib/walk";
import { box, frameOf, project, type Frame, type Poly } from "../kit";
import { Shape, Solid } from "../KitShapes";

// A small town car, drawn in its own 2x2 frame round the centre (1, 1) and
// moved into place by a transform, so driving never re-renders it. Of a
// box the viewer sees the faces at far u ("right") and far v ("left"), so
// a car heading along u shows its long side on the left face and its nose
// or tail on the right face, and one heading along v the other way round.
const SIZE: Footprint = { cols: 2, rows: 2 };
const frame: Frame = frameOf(footprintCorners({ col: 0, row: 0 }, SIZE), SIZE);
export const CAR_ORIGIN = { col: 1, row: 1 } as const;

const LENGTH = 0.92;
const WIDTH = 0.46;
const WHEEL = 0.11;
const STEPS = 12;

// A wheel: a disc standing in the plane of a side face.
const wheel = (alongU: boolean, side: number, at: number, r: number): Poly =>
  Array.from({ length: STEPS }, (_, i) => {
    const t = (i / STEPS) * Math.PI * 2;
    const run = at + r * Math.cos(t);
    const z = WHEEL + r * Math.sin(t);
    return project(
      frame,
      alongU ? { u: run, v: side, z } : { u: side, v: run, z },
    );
  });

// A lamp on an end face, `offset` in from one corner across the car.
const lamp = (
  alongU: boolean,
  end: number,
  from: number,
  offset: number,
): Poly => {
  const a = from + offset;
  const b = a + 0.1;
  const z0 = 0.19;
  const z1 = 0.25;
  const at = (across: number, z: number) =>
    project(
      frame,
      alongU ? { u: end, v: across, z } : { u: across, v: end, z },
    );
  return [at(a, z0), at(b, z0), at(b, z1), at(a, z1)];
};

export const CarArt = memo(function CarArt({
  facing,
  tone,
}: {
  readonly facing: Facing;
  readonly tone: number;
}) {
  const alongU = facing === "se" || facing === "nw";
  // Heading towards the viewer's far face shows the nose there.
  const noseVisible = facing === "se" || facing === "sw";
  const [w, d] = alongU ? [LENGTH, WIDTH] : [WIDTH, LENGTH];
  const u = 1 - w / 2;
  const v = 1 - d / 2;
  const paint = `car-${tone}`;

  // The cabin sits back from the nose, over the rear wheels.
  const cabinLength = 0.5;
  const back = noseVisible ? -0.08 : 0.08;
  const cabin = alongU
    ? {
        u: 1 - cabinLength / 2 + back,
        v: v + 0.04,
        w: cabinLength,
        d: d - 0.08,
      }
    : {
        u: u + 0.04,
        v: 1 - cabinLength / 2 + back,
        w: w - 0.08,
        d: cabinLength,
      };

  // The long side the viewer sees, and the end face.
  const side = alongU ? v + d : u + w;
  const end = alongU ? u + w : v + d;
  const start = alongU ? u : v;
  const across = alongU ? v : u;
  const span = alongU ? d : w;
  const wheels = [start + 0.22, start + LENGTH - 0.22];

  return (
    <g className="detail">
      <Solid faces={box(frame, { u, v, z: 0.07, w, d, h: 0.2 })} fill={paint} />
      {wheels.map((at) => (
        <g key={at}>
          <Shape points={wheel(alongU, side, at, WHEEL)} fill="tyre" />
          <Shape points={wheel(alongU, side, at, WHEEL * 0.45)} fill="hub" />
        </g>
      ))}
      <Shape
        points={lamp(alongU, end, across, 0.05)}
        fill={noseVisible ? "lamp-glow" : "car-tail"}
      />
      <Shape
        points={lamp(alongU, end, across, span - 0.15)}
        fill={noseVisible ? "lamp-glow" : "car-tail"}
      />
      <Solid
        faces={box(frame, { ...cabin, z: 0.27, h: 0.17 })}
        fill="car-glass"
        top={paint}
      />
    </g>
  );
});
