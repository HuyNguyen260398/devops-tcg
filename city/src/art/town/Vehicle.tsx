import { memo } from "react";
import { BODY, LOOKS, type LookId, type VehicleKind } from "@/lib/fleet";
import { footprintCorners, type Footprint } from "@/lib/iso";
import type { Facing } from "@/lib/walk";
import {
  box,
  frameOf,
  opening,
  project,
  type Block,
  type Frame,
  type Poly,
} from "../kit";
import { Shape, Solid } from "../KitShapes";

// The vehicles, each drawn in its own 2x2 frame round the centre (1, 1) and
// moved into place by a transform, so driving never re-renders one.
//
// Art is written once, from tail to nose: `s` runs along the vehicle with 0
// at its middle and the nose at +length/2, `a` across it from the far side
// (0) to the side the viewer sees (its width), and `z` up. `turned` lays that
// out for a facing. Of a box the viewer sees the faces at far u ("right") and
// far v ("left"), so a vehicle always shows one long side, and either its
// nose or its tail.
const SIZE: Footprint = { cols: 2, rows: 2 };
const frame: Frame = frameOf(footprintCorners({ col: 0, row: 0 }, SIZE), SIZE);
export const VEHICLE_ORIGIN = { col: 1, row: 1 } as const;

const WHEEL = 0.11;
const STEPS = 12;
const FLOOR = 0.07;

type Span = readonly [from: number, to: number];

const turned = (facing: Facing, kind: VehicleKind) => {
  const { length, width } = BODY[kind];
  const alongU = facing === "se" || facing === "nw";
  // Heading towards the viewer's far face shows the nose there.
  const noseVisible = facing === "se" || facing === "sw";
  const dir = noseVisible ? 1 : -1;
  const side = 1 - width / 2;

  const at = (s: number, a: number, z: number) =>
    project(
      frame,
      alongU
        ? { u: 1 + dir * s, v: side + a, z }
        : { u: side + a, v: 1 + dir * s, z },
    );
  const block = ([s0, s1]: Span, [z0, z1]: Span, inset = 0): Block => {
    const start = 1 + Math.min(dir * s0, dir * s1);
    const long = s1 - s0;
    const wide = width - inset * 2;
    return alongU
      ? { u: start, v: side + inset, z: z0, w: long, d: wide, h: z1 - z0 }
      : { u: side + inset, v: start, z: z0, w: wide, d: long, h: z1 - z0 };
  };

  return {
    nose: length / 2,
    tail: -length / 2,
    width,
    noseVisible,
    block,
    // A patch on the long side.
    flank: ([s0, s1]: Span, [z0, z1]: Span, a = width): Poly => [
      at(s0, a, z0),
      at(s1, a, z0),
      at(s1, a, z1),
      at(s0, a, z1),
    ],
    // A patch on an end, `s` along.
    end: (s: number, [a0, a1]: Span, [z0, z1]: Span): Poly => [
      at(s, a0, z0),
      at(s, a1, z0),
      at(s, a1, z1),
      at(s, a0, z1),
    ],
    // A window in a block's long side, which lights up after dark.
    pane: (wall: Block, [s0, s1]: Span, [z0, z1]: Span): string =>
      opening(frame, wall, alongU ? "left" : "right", {
        at: 1 + Math.min(dir * s0, dir * s1) - (alongU ? wall.u : wall.v),
        width: s1 - s0,
        bottom: z0 - (wall.z ?? 0),
        height: z1 - z0,
      }),
    disc: (s: number, z: number, r: number): Poly =>
      Array.from({ length: STEPS }, (_, i) => {
        const t = (i / STEPS) * Math.PI * 2;
        return at(s + r * Math.cos(t), width, z + r * Math.sin(t));
      }),
  };
};

type Turned = ReturnType<typeof turned>;

function Wheels({
  of,
  at,
}: {
  readonly of: Turned;
  readonly at: readonly number[];
}) {
  return (
    <>
      {at.map((s) => (
        <g key={s}>
          <Shape points={of.disc(s, WHEEL, WHEEL)} fill="tyre" />
          <Shape points={of.disc(s, WHEEL, WHEEL * 0.45)} fill="hub" />
        </g>
      ))}
    </>
  );
}

// The two lamps on whichever end shows: white ahead, red behind.
function Lamps({ of, z = 0.19 }: { readonly of: Turned; readonly z?: number }) {
  const s = of.noseVisible ? of.nose : of.tail;
  const fill = of.noseVisible ? "lamp-glow" : "car-tail";
  return (
    <>
      {[0.05, of.width - 0.15].map((a) => (
        <Shape
          key={a}
          points={of.end(s, [a, a + 0.1], [z, z + 0.06])}
          fill={fill}
        />
      ))}
    </>
  );
}

// Parts that stand in a row, given from tail to nose, drawn back to front.
const inRow = (of: Turned, ...parts: readonly JSX.Element[]) =>
  (of.noseVisible ? parts : [...parts].reverse()).map((part, i) => (
    <g key={i}>{part}</g>
  ));

// The car, and the taxi built on it.
function Saloon({
  of,
  paint,
  children,
}: {
  readonly of: Turned;
  readonly paint: string;
  readonly children?: React.ReactNode;
}) {
  return (
    <>
      <Solid
        faces={box(frame, of.block([of.tail, of.nose], [FLOOR, 0.27]))}
        fill={paint}
      />
      {children}
      <Wheels of={of} at={[of.tail + 0.22, of.nose - 0.22]} />
      <Lamps of={of} />
      <Solid
        faces={box(frame, of.block([-0.33, 0.17], [0.27, 0.44], 0.04))}
        fill="car-glass"
        top={paint}
      />
    </>
  );
}

const CHECKS = [-0.1, 0.02, 0.14];

function Taxi({ of }: { readonly of: Turned }) {
  return (
    <>
      <Saloon of={of} paint="taxi">
        {CHECKS.map((s) => (
          <Shape
            key={s}
            points={of.flank([s - 0.05, s + 0.01], [0.17, 0.23])}
            fill="tyre"
          />
        ))}
      </Saloon>
      <Solid
        faces={box(frame, of.block([-0.13, -0.03], [0.44, 0.52], 0.13))}
        fill="taxi-lamp"
      />
    </>
  );
}

function Van({ of }: { readonly of: Turned }) {
  const cab = 0.27;
  return (
    <>
      {inRow(
        of,
        <>
          <Solid
            faces={box(frame, of.block([of.tail, cab], [FLOOR, 0.6]))}
            fill="van"
          />
          <Shape
            points={of.flank([of.tail, cab], [0.2, 0.27])}
            fill="van-stripe"
          />
          {/* A parcel on its side, and the cab window. */}
          <Shape points={of.flank([-0.3, -0.1], [0.32, 0.5])} fill="parcel" />
          <Shape
            points={of.flank([0.06, cab - 0.03], [0.33, 0.52])}
            fill="car-glass"
          />
          {of.noseVisible ? (
            <Shape
              points={of.end(cab, [0.04, of.width - 0.04], [0.33, 0.54])}
              fill="car-glass"
            />
          ) : (
            [0.05, of.width / 2 + 0.02].map((a) => (
              <Shape
                key={a}
                points={of.end(of.tail, [a, a + 0.17], [0.34, 0.52])}
                fill="car-glass"
              />
            ))
          )}
        </>,
        <Solid
          faces={box(frame, of.block([cab, of.nose], [FLOOR, 0.3]))}
          fill="van"
        />,
      )}
      <Wheels of={of} at={[of.tail + 0.2, of.nose - 0.2]} />
      <Lamps of={of} />
    </>
  );
}

const BUS_WINDOWS = [-0.62, -0.38, -0.14, 0.1];

function Bus({ of }: { readonly of: Turned }) {
  const body = of.block([of.tail, of.nose], [FLOOR, 0.72]);
  return (
    <>
      <Solid faces={box(frame, body)} fill="bus" top="bus-roof" />
      <Shape
        points={of.flank([of.tail, of.nose], [0.26, 0.32])}
        fill="bus-roof"
      />
      {BUS_WINDOWS.map((s) => (
        <Shape
          key={s}
          d={of.pane(body, [s, s + 0.2], [0.38, 0.6])}
          fill="car-glass"
        />
      ))}
      {/* The door, by the driver. */}
      <Shape points={of.flank([0.4, 0.6], [0.12, 0.6])} fill="car-glass" />
      <Wheels of={of} at={[of.tail + 0.28, 0.24]} />
      {of.noseVisible ? (
        <>
          <Shape
            points={of.end(of.nose, [0.04, of.width - 0.04], [0.32, 0.56])}
            fill="car-glass"
          />
          <Shape
            points={of.end(of.nose, [0.1, of.width - 0.1], [0.6, 0.68])}
            fill="lamp-glow"
          />
        </>
      ) : (
        <Shape
          points={of.end(of.tail, [0.08, of.width - 0.08], [0.4, 0.6])}
          fill="car-glass"
        />
      )}
      <Lamps of={of} z={0.17} />
      <Solid
        faces={box(frame, of.block([-0.4, -0.05], [0.72, 0.79], 0.12))}
        fill="bus-roof"
      />
    </>
  );
}

const RUNGS = [-0.52, -0.27, -0.02];

function FireEngine({ of }: { readonly of: Turned }) {
  const cab = 0.25;
  return (
    <>
      {inRow(
        of,
        <>
          <Solid
            faces={box(frame, of.block([of.tail, cab], [FLOOR, 0.52]))}
            fill="fire-engine"
          />
          {[-0.58, -0.32, -0.06].map((s) => (
            <Shape
              key={s}
              points={of.flank([s, s + 0.22], [0.26, 0.45])}
              fill="hub"
            />
          ))}
          {of.noseVisible ? null : (
            <Shape
              points={of.end(of.tail, [0.1, of.width - 0.1], [0.28, 0.46])}
              fill="hub"
            />
          )}
        </>,
        <>
          <Solid
            faces={box(frame, of.block([cab, of.nose], [FLOOR, 0.62]))}
            fill="fire-engine"
          />
          <Shape
            points={of.flank([cab + 0.08, of.nose - 0.05], [0.34, 0.54])}
            fill="car-glass"
          />
          {of.noseVisible ? (
            <Shape
              points={of.end(of.nose, [0.04, of.width - 0.04], [0.33, 0.55])}
              fill="car-glass"
            />
          ) : null}
        </>,
      )}
      <Shape points={of.flank([of.tail, of.nose], [0.2, 0.24])} fill="van" />
      <Wheels of={of} at={[of.tail + 0.26, of.nose - 0.22]} />
      <Lamps of={of} z={0.13} />
      {inRow(
        of,
        <>
          <Solid
            faces={box(frame, of.block([-0.6, 0.2], [0.55, 0.6], 0.13))}
            fill="hub"
          />
          {RUNGS.map((s) => (
            <Shape key={s} points={ladderGap(of, s)} fill="tyre" />
          ))}
        </>,
        <Solid
          faces={box(frame, of.block([0.36, 0.46], [0.62, 0.69], 0.07))}
          fill="siren"
        />,
      )}
    </>
  );
}

// The dark gap between two rungs, on top of the ladder.
const ladderGap = (of: Turned, s: number): Poly => {
  const { u, v, w, d } = of.block([s, s + 0.15], [0, 0], 0.19);
  return [
    { u, v },
    { u: u + w, v },
    { u: u + w, v: v + d },
    { u, v: v + d },
  ].map((corner) => project(frame, { ...corner, z: 0.6 }));
};

function Pickup({ of }: { readonly of: Turned }) {
  return (
    <>
      <Solid
        faces={box(frame, of.block([of.tail, of.nose], [FLOOR, 0.29]))}
        fill="pickup"
      />
      {inRow(
        of,
        <>
          {inRow(
            of,
            <Solid
              faces={box(frame, of.block([-0.43, -0.2], [0.29, 0.45], 0.08))}
              fill="parcel"
            />,
            <Solid
              faces={box(frame, of.block([-0.19, -0.07], [0.29, 0.39], 0.12))}
              fill="timber"
            />,
          )}
          {/* The bed's near side stands in front of what it carries. */}
          <Shape
            points={of.flank([of.tail, -0.03], [0.27, 0.35])}
            fill="pickup"
          />
          {of.noseVisible ? null : (
            <Shape
              points={of.end(of.tail, [0, of.width], [0.27, 0.35])}
              fill="pickup"
            />
          )}
        </>,
        <Solid
          faces={box(frame, of.block([-0.03, 0.25], [0.29, 0.48], 0.03))}
          fill="car-glass"
          top="pickup"
        />,
      )}
      <Wheels of={of} at={[of.tail + 0.21, of.nose - 0.21]} />
      <Lamps of={of} />
    </>
  );
}

function Camper({ of }: { readonly of: Turned }) {
  const cab = 0.3;
  const home = of.block([of.tail, cab], [FLOOR, 0.72]);
  return (
    <>
      {inRow(
        of,
        <>
          <Solid faces={box(frame, home)} fill="camper" />
          <Shape
            points={of.flank([of.tail, cab], [0.24, 0.31])}
            fill="camper-stripe"
          />
          <Shape
            d={of.pane(home, [-0.48, -0.22], [0.4, 0.58])}
            fill="car-glass"
          />
          <Shape
            points={of.flank([-0.12, 0.06], [0.14, 0.58])}
            fill="camper-stripe"
          />
          {of.noseVisible ? null : (
            <Shape
              points={of.end(of.tail, [0.12, of.width - 0.12], [0.4, 0.58])}
              fill="car-glass"
            />
          )}
        </>,
        <>
          <Solid
            faces={box(frame, of.block([cab, of.nose], [FLOOR, 0.29]))}
            fill="camper"
          />
          <Solid
            faces={box(frame, of.block([cab, 0.48], [0.29, 0.5], 0.03))}
            fill="car-glass"
          />
          {/* The bunk over the cab. */}
          <Solid
            faces={box(frame, of.block([cab, 0.52], [0.5, 0.72]))}
            fill="camper"
          />
        </>,
      )}
      <Wheels of={of} at={[of.tail + 0.26, of.nose - 0.2]} />
      <Lamps of={of} />
    </>
  );
}

const RIBS = [-0.78, -0.48, -0.18, 0.12];

function Truck({ of }: { readonly of: Turned }) {
  const cab = 0.52;
  return (
    <>
      <Solid
        faces={box(frame, of.block([of.tail, cab], [0.12, 0.2], 0.03))}
        fill="tyre"
      />
      {inRow(
        of,
        <>
          <Solid
            faces={box(frame, of.block([of.tail, 0.45], [0.2, 0.82]))}
            fill="container"
          />
          {RIBS.map((s) => (
            <Shape
              key={s}
              points={of.flank([s, s + 0.15], [0.28, 0.74])}
              fill="container-rib"
            />
          ))}
          {of.noseVisible
            ? null
            : [0.05, of.width / 2 + 0.02].map((a) => (
                <Shape
                  key={a}
                  points={of.end(of.tail, [a, a + 0.18], [0.26, 0.76])}
                  fill="container-rib"
                />
              ))}
        </>,
        <>
          <Solid
            faces={box(frame, of.block([cab, of.nose], [FLOOR, 0.66]))}
            fill="truck"
          />
          <Shape
            points={of.flank([cab + 0.12, of.nose - 0.04], [0.36, 0.56])}
            fill="car-glass"
          />
          {of.noseVisible ? (
            <Shape
              points={of.end(of.nose, [0.04, of.width - 0.04], [0.36, 0.58])}
              fill="car-glass"
            />
          ) : null}
        </>,
      )}
      <Wheels of={of} at={[-0.7, -0.44, 0.72]} />
      <Lamps of={of} z={0.14} />
    </>
  );
}

const ART: Record<
  Exclude<VehicleKind, "car">,
  (props: { readonly of: Turned }) => JSX.Element
> = {
  taxi: Taxi,
  van: Van,
  bus: Bus,
  "fire-engine": FireEngine,
  pickup: Pickup,
  camper: Camper,
  truck: Truck,
};

export const VehicleArt = memo(function VehicleArt({
  facing,
  look: id,
}: {
  readonly facing: Facing;
  readonly look: LookId;
}) {
  const look = LOOKS[id];
  const of = turned(facing, look.kind);
  if (look.kind === "car") {
    return (
      <g className="detail vehicle">
        <Saloon of={of} paint={`car-${look.tone}`} />
      </g>
    );
  }
  const Art = ART[look.kind];
  return (
    <g className="detail vehicle">
      <Art of={of} />
    </g>
  );
});
