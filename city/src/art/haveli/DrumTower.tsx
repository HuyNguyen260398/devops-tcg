import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  dome,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { chhatri, ChhatriParts, ledge, lineTo, Shadow } from "./parts";

// Event-Driven Architecture: a drum house over a town gate. The drummer beats
// the hour once and tells nobody in particular; the baker, the gatekeeper and
// anyone who moves in tomorrow each do their own part on hearing it.
const BASE: Block = { u: 0.3, v: 0.3, w: 1.3, d: 1.0, h: 0.92 };
const FLOOR = 1.0;
const POSTS = [0.4, 0.93, 1.46];

const geometry = (frame: Frame) => {
  const post = (u: number, v: number) =>
    box(frame, { u, v, z: FLOOR, w: 0.07, d: 0.07, h: 0.74 });
  return {
    shadow: box(frame, { u: 0.3, v: 0.3, w: 1.5, d: 1.2, h: 0 }).top,
    base: box(frame, BASE),
    gate: opening(
      frame,
      BASE,
      "left",
      { at: 0.42, width: 0.46, bottom: 0, height: 0.42 },
      { arch: true },
    ),
    niches: [0.12, 1.0].map((at) =>
      opening(
        frame,
        BASE,
        "left",
        { at, width: 0.18, bottom: 0.3, height: 0.2 },
        { arch: true },
      ),
    ),
    side: [0.14, 0.42, 0.7].map((at) =>
      opening(
        frame,
        BASE,
        "right",
        { at, width: 0.17, bottom: 0.3, height: 0.2 },
        { arch: true },
      ),
    ),
    floor: ledge(frame, BASE),
    back: [...POSTS.map((u) => post(u, 0.36)), post(1.46, 0.76)],
    stand: box(frame, {
      u: 0.72,
      v: 0.78,
      z: FLOOR,
      w: 0.44,
      d: 0.44,
      h: 0.08,
    }),
    drum: cylinder(frame, {
      u: 0.94,
      v: 0.98,
      z: FLOOR + 0.08,
      r: 0.25,
      h: 0.26,
    }),
    skin: cylinder(frame, { u: 0.94, v: 0.98, z: FLOOR + 0.34, r: 0.21, h: 0 }),
    // No post in the middle of the front, where the drum is seen.
    front: [POSTS[0], POSTS[2]].map((u) => post(u, 1.17)),
    canopy: box(frame, {
      u: 0.32,
      v: 0.28,
      z: FLOOR + 0.74,
      w: 1.28,
      d: 1.04,
      h: 0.09,
    }),
    dome: dome(frame, {
      u: 0.96,
      v: 0.8,
      z: FLOOR + 0.83,
      r: 0.36,
      rise: 0.6,
      point: 0.7,
    }),
    finial: cylinder(frame, {
      u: 0.96,
      v: 0.8,
      z: FLOOR + 1.38,
      r: 0.025,
      h: 0.16,
    }),
    corners: [
      { u: 1.34, v: 0.34 },
      { u: 0.36, v: 1.06 },
    ].map(({ u, v }) =>
      chhatri(frame, { u, v, z: FLOOR + 0.83, w: 0.2, h: 0.12 }),
    ),
    // Everyone listening has a flag out, on a pole of their own.
    flags: [
      { u: 0.24, v: 1.66, fill: "haveli-indigo" },
      { u: 0.94, v: 1.78, fill: "haveli-marigold" },
      { u: 1.7, v: 1.6, fill: "haveli-leaf" },
    ].map(({ u, v, fill }) => ({
      fill,
      pole: lineTo(
        project(frame, { u, v, z: 0 }),
        project(frame, { u, v, z: 0.56 }),
      ),
      cloth: [
        project(frame, { u, v, z: 0.56 }),
        project(frame, { u: u + 0.22, v, z: 0.46 }),
        project(frame, { u, v, z: 0.34 }),
      ],
    })),
  };
};

function DrumTower({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.base} fill="haveli-pink" />
        <Shape d={g.gate} fill="haveli-shade" shade="left" />
        {g.niches.map((d) => (
          <Shape key={d} d={d} fill="haveli-lime" shade="left" />
        ))}
        {g.side.map((d) => (
          <Shape key={d} d={d} fill="haveli-lime" shade="right" />
        ))}
        <Solid faces={g.floor} fill="haveli-lime" />
        {g.back.map((faces, i) => (
          <Solid key={i} faces={faces} fill="haveli-rose" />
        ))}
        <Solid faces={g.stand} fill="haveli-timber" />
        <Shape d={g.drum.body} fill="haveli-signal" shade="left" />
        <Shape d={g.drum.top} fill="haveli-brass" shade="top" />
        <Shape d={g.skin.top} fill="haveli-lime" shade="top" />
        {g.front.map((faces, i) => (
          <Solid key={i} faces={faces} fill="haveli-rose" />
        ))}
        <Solid faces={g.canopy} fill="haveli-lime" />
        <Shape d={g.finial.body} fill="haveli-brass" shade="left" />
        <Shape d={g.dome} fill="haveli-rose" shade="top" />
        <g className="detail">
          {g.corners.map((part, i) => (
            <ChhatriParts key={i} part={part} fill="haveli-rose" />
          ))}
        </g>
        {g.flags.map(({ pole, cloth, fill }) => (
          <g key={fill}>
            <Line d={pole} />
            <Shape points={cloth} fill={fill} shade="left" />
          </g>
        ))}
      </g>
    </>
  );
}

export const DRUM_TOWER: ArtEntry = {
  Art: DrumTower,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
