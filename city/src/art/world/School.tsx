import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  gable,
  opening,
  plotFrame,
  polysIn,
  project,
  ring,
  riseOf,
  type Block,
  type Frame,
  type Point3,
  type Poly,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { flag, FlagParts, ledge, Shadow, strokes } from "./parts";

// Container Orchestration: a Vietnamese school in the ochre and green
// shutters of the colonial era. The head's timetable says which class goes in
// which room, and a class whose room is lost is given another.
const WING: Block = { u: 0.18, v: 0.2, w: 1.64, d: 0.72, h: 1.02 };
const PORCH: Block = { u: 0.78, v: 0.92, w: 0.44, d: 0.14, h: 1.12 };
const BAYS = [0.08, 0.34, 1.12, 1.38];
const ROOMS = ["world-blue", "world-red", "world-leaf", "world-lamp"];
const ROOF_RISE = 0.42;

// A long hipped roof: its ridge runs along u and stops short of both ends.
const hippedRoof = (frame: Frame) => {
  const o = 0.08;
  const z = WING.h + 0.07;
  const u0 = WING.u - o;
  const u1 = WING.u + WING.w + o;
  const v0 = WING.v - o;
  const v1 = WING.v + WING.d + o;
  const vm = (v0 + v1) / 2;
  const at = (points: readonly Point3[]): Poly =>
    points.map((point) => project(frame, point));
  const a = { u: u0 + 0.4, v: vm, z: z + ROOF_RISE };
  const b = { u: u1 - 0.4, v: vm, z: z + ROOF_RISE };
  return {
    back: at([{ u: u0, v: v0, z }, { u: u1, v: v0, z }, b, a]),
    far: at([{ u: u0, v: v0, z }, a, { u: u0, v: v1, z }]),
    front: at([a, b, { u: u1, v: v1, z }, { u: u0, v: v1, z }]),
    end: at([b, { u: u1, v: v0, z }, { u: u1, v: v1, z }]),
    tiles: strokes(
      frame,
      [0.3, 0.55, 1.45, 1.7].map((u) => [
        { u, v: v1, z },
        {
          u: Math.min(Math.max(u, a.u), b.u),
          v: vm,
          z: z + ROOF_RISE,
        },
      ]),
    ),
  };
};

const geometry = (frame: Frame) => {
  const front = (bottom: number, height: number, arch: boolean) =>
    BAYS.map((at) =>
      opening(
        frame,
        WING,
        "left",
        { at, width: 0.17, bottom, height },
        { arch },
      ),
    );
  const crown = project(frame, { u: 1.78, v: 1.52, z: 0.62 });
  return {
    shadow: box(frame, { u: 0.18, v: 0.2, w: 1.7, d: 1.6, h: 0 }).top,
    wing: box(frame, WING),
    band: box(frame, { ...WING, v: WING.v + WING.d, z: 0.46, d: 0.03, h: 0.1 }),
    doors: front(0, 0.3, true),
    shutters: front(0.64, 0.26, false),
    side: [0.12, 0.42].flatMap((at) =>
      [0.14, 0.64].map((bottom) =>
        opening(frame, WING, "right", {
          at,
          width: 0.16,
          bottom,
          height: 0.24,
        }),
      ),
    ),
    eaves: ledge(frame, WING, { out: 0.06, h: 0.07 }),
    roof: hippedRoof(frame),
    porch: box(frame, PORCH),
    entry: opening(
      frame,
      PORCH,
      "left",
      { at: 0.11, width: 0.22, bottom: 0, height: 0.34 },
      { arch: true },
    ),
    timetable: opening(frame, PORCH, "left", {
      at: 0.08,
      width: 0.28,
      bottom: 0.62,
      height: 0.3,
    }),
    slots: strokes(frame, [
      [
        { u: PORCH.u + 0.08, v: 1.06, z: 0.77 },
        { u: PORCH.u + 0.36, v: 1.06, z: 0.77 },
      ],
      [
        { u: PORCH.u + 0.22, v: 1.06, z: 0.62 },
        { u: PORCH.u + 0.22, v: 1.06, z: 0.92 },
      ],
    ]),
    pediment: gable(
      frame,
      { ...PORCH, u: PORCH.u - 0.05, w: PORCH.w + 0.1, d: PORCH.d + 0.05 },
      { rise: 0.3, axis: "v" },
    ),
    flag: flag(frame, { u: 0.62, v: 1.62, h: 1.0 }),
    // A flame tree in blossom, and the schoolyard drum on its stand.
    trunk: cylinder(frame, { u: 1.78, v: 1.52, z: 0, r: 0.04, h: 0.5 }).body,
    blossom: `M ${crown.x - 11} ${crown.y + 4} q -4 -7 3 -9 q 1 -7 9 -5 q 8 -2 9 5 q 6 3 2 9 q -5 5 -12 2 q -7 3 -11 -2 Z`,
    bed: ring(frame, { u: 1.78, v: 1.52, z: 0, r: 0.15 }),
    stand: box(frame, { u: 1.0, v: 1.58, w: 0.22, d: 0.16, h: 0.16 }),
    drum: cylinder(frame, { u: 1.11, v: 1.66, z: 0.16, r: 0.1, h: 0.16 }),
    path: box(frame, { u: 0.86, v: 1.06, w: 0.28, d: 0.9, h: 0 }).top,
  };
};

function School({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Shape points={g.path} fill="world-cream" />
        <Solid faces={g.wing} fill="world-ochre" />
        <g className="detail">
          {g.doors.map((d, i) => (
            <Shape key={d} d={d} fill={ROOMS[i]} shade="left" />
          ))}
          <Solid faces={g.band} fill="world-cream" />
        </g>
        {g.shutters.map((d) => (
          <Shape key={d} d={d} fill="world-shutter" shade="left" />
        ))}
        {g.side.map((d) => (
          <Shape key={d} d={d} fill="world-shutter" shade="right" />
        ))}
        <Solid faces={g.eaves} fill="world-cream" />
        <Shape points={g.roof.back} fill="world-tile" shade="right" />
        <Shape points={g.roof.far} fill="world-tile" shade="left" />
        <Shape points={g.roof.front} fill="world-tile" shade="top" />
        <Shape points={g.roof.end} fill="world-tile" shade="right" />
        <g className="detail">
          <Line d={g.roof.tiles} />
        </g>
        <Solid faces={g.porch} fill="world-ochre" />
        <Shape d={g.entry} fill="world-shade" shade="left" />
        <Shape d={g.timetable} fill="world-cream" shade="left" />
        <g className="detail">
          <Line d={g.slots} />
        </g>
        <Shape points={g.pediment.back} fill="world-tile" shade="left" />
        <Shape points={g.pediment.front} fill="world-tile" shade="right" />
        <Shape points={g.pediment.end} fill="world-cream" shade="left" />
        <g className="detail">
          <Shape d={g.bed} fill="world-leaf" />
          <Solid faces={g.stand} fill="world-timber" />
          <Shape d={g.drum.body} fill="world-red" shade="right" />
          <Shape d={g.drum.top} fill="world-cream" shade="top" />
          <FlagParts part={g.flag} fill="world-red" />
        </g>
        <Shape d={g.trunk} fill="world-timber" shade="right" />
        <Shape d={g.blossom} fill="world-coral" />
      </g>
    </>
  );
}

export const SCHOOL: ArtEntry = {
  Art: School,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
