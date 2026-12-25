import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  taper,
  type Block,
  type Frame,
  type Point3,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  engine,
  EngineParts,
  Shadow,
  strokes,
  track,
  TrackParts,
} from "./parts";

// CI/CD: an engine works with one line through it. A frame gets its boiler
// and then its cab, and it cannot roll on to the next stand until the lamp
// over the gate has gone green.
// The line runs along the plot's far side, clear of the office next door.
const HALL: Block = { u: 0.14, v: 0.12, w: 0.78, d: 1.76, h: 0.62 };
const TEETH = 4;
const SAW = 0.34;
const DOORS = [0.1, 0.54, 0.98, 1.42];
const LINE = { axis: "v", at: 1.46 } as const;
const STANDS = [0.03, 0.64, 1.25];
const GATES = [0.695, 1.305];

// Factory roof: each tooth slopes up to an upright window.
const saw = (frame: Frame) => {
  const d = HALL.d / TEETH;
  const at = (points: readonly Point3[]) =>
    points.map((p) => project(frame, p));
  const [u0, u1, z] = [HALL.u, HALL.u + HALL.w, HALL.h];
  return Array.from({ length: TEETH }, (_, i) => {
    const v0 = HALL.v + d * i;
    const v1 = v0 + d;
    return {
      slope: at([
        { u: u0, v: v0, z },
        { u: u1, v: v0, z },
        { u: u1, v: v1, z: z + SAW },
        { u: u0, v: v1, z: z + SAW },
      ]),
      end: at([
        { u: u1, v: v0, z },
        { u: u1, v: v1, z },
        { u: u1, v: v1, z: z + SAW },
      ]),
      glass: at([
        { u: u0, v: v1, z },
        { u: u1, v: v1, z },
        { u: u1, v: v1, z: z + SAW },
        { u: u0, v: v1, z: z + SAW },
      ]),
    };
  });
};

const geometry = (frame: Frame) => {
  const mouth = { u: 0.3, v: 0.3, z: 1.94 };
  return {
    shadow: box(frame, { u: 0.14, v: 0.12, w: 1.0, d: 1.76, h: 0 }).top,
    chimney: taper(frame, { u: 0.3, v: 0.3, z: 0, r: 0.15, h: 1.86, top: 0.1 }),
    cap: box(frame, {
      u: mouth.u - 0.12,
      v: mouth.v - 0.12,
      z: 1.86,
      w: 0.24,
      d: 0.24,
      h: 0.08,
    }),
    hall: box(frame, HALL),
    band: box(frame, { u: 0.92, v: 0.12, z: 0.52, w: 0.03, d: 1.76, h: 0.07 }),
    doors: DOORS.map((at) =>
      opening(
        frame,
        HALL,
        "right",
        { at, width: 0.24, bottom: 0, height: 0.32 },
        { arch: true },
      ),
    ),
    windows: [0.14, 0.44].map((at) =>
      opening(
        frame,
        HALL,
        "left",
        { at, width: 0.18, bottom: 0.18, height: 0.22 },
        { arch: true },
      ),
    ),
    roof: saw(frame),
    track: track(frame, LINE, 0.02, 1.98),
    engines: STANDS.map((from) => engine(frame, LINE, from)),
    // A gate over the line before each stand but the first: two posts, a
    // beam, and the lamp that says the last stand's work has passed.
    gates: GATES.map((v) => ({
      far: strokes(frame, [
        [
          { u: 1.22, v, z: 0 },
          { u: 1.22, v, z: 0.66 },
        ],
      ]),
      near: strokes(frame, [
        [
          { u: 1.7, v, z: 0 },
          { u: 1.7, v, z: 0.66 },
        ],
      ]),
      beam: box(frame, {
        u: 1.18,
        v: v - 0.05,
        z: 0.6,
        w: 0.56,
        d: 0.1,
        h: 0.1,
      }),
      lamp: box(frame, {
        u: 1.38,
        v: v - 0.05,
        z: 0.7,
        w: 0.16,
        d: 0.1,
        h: 0.16,
      }),
    })),
  };
};

function EngineWorks({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape d={g.chimney} fill="railway-brick" shade="right" />
        <Solid faces={g.cap} fill="railway-cream" top="railway-coal" />
        <Solid faces={g.hall} fill="railway-brick" />
        {g.roof.map(({ slope, end, glass }, i) => (
          <g key={i}>
            <Shape points={slope} fill="railway-slate" shade="top" />
            <Shape points={glass} fill="railway-glass" shade="left" />
            <Shape points={end} fill="railway-brick" shade="right" />
          </g>
        ))}
        <Solid faces={g.band} fill="railway-cream" />
        {g.doors.map((d) => (
          <Shape key={d} d={d} fill="railway-amber" shade="right" />
        ))}
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="railway-glass" shade="left" />
          ))}
        </g>
        <TrackParts part={g.track} />
        <EngineParts part={g.engines[0]} fill="railway-iron" stage={1} />
        <GateParts gate={g.gates[0]} />
        <EngineParts part={g.engines[1]} fill="railway-iron" stage={2} />
        <GateParts gate={g.gates[1]} />
        <EngineParts part={g.engines[2]} fill="railway-iron" />
      </g>
    </>
  );
}

function GateParts({
  gate,
}: {
  readonly gate: ReturnType<typeof geometry>["gates"][number];
}) {
  return (
    <>
      <Line d={gate.far} className="railway-post" />
      <Line d={gate.near} className="railway-post" />
      <Solid faces={gate.beam} fill="railway-cream" />
      <Solid faces={gate.lamp} fill="railway-green" />
    </>
  );
}

export const ENGINE_WORKS: ArtEntry = {
  Art: EngineWorks,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
