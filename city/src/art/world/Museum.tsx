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
  type Poly,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { ledge, lineThrough, Shadow } from "./parts";

// Immutable Infrastructure: a Cairo museum, terracotta behind a pale arched
// portal. An exhibit sits sealed in its case. To change one, the keepers bring
// a whole new case and take the old one away; nobody opens the glass.
const HALL: Block = { u: 0.16, v: 0.16, w: 1.68, d: 1.0, h: 0.74 };
const PORTAL: Block = { u: 0.68, v: 1.16, w: 0.64, d: 0.16, h: 0.96 };
const WINDOWS = [0.1, 0.32, 1.22, 1.44];
const CASE: Block = { u: 1.14, v: 1.56, z: 0.14, w: 0.26, d: 0.26, h: 0.36 };

// A four-sided needle: its two visible faces and its gilded tip.
const obelisk = (
  frame: Frame,
  { u, v, w, h }: { u: number; v: number; w: number; h: number },
) => {
  const t = w * 0.18;
  const cap = h - 0.16;
  const p = (du: number, dv: number, z: number) =>
    project(frame, { u: u + du, v: v + dv, z });
  const apex = p(w / 2, w / 2, h);
  const near = [p(w, w, 0), p(w - t, w - t, cap)] as const;
  const left = [p(0, w, 0), p(t, w - t, cap)] as const;
  const right = [p(w, 0, 0), p(w - t, t, cap)] as const;
  return {
    left: [left[0], near[0], near[1], left[1]] as Poly,
    right: [right[0], near[0], near[1], right[1]] as Poly,
    tipLeft: [left[1], near[1], apex] as Poly,
    tipRight: [right[1], near[1], apex] as Poly,
  };
};

const geometry = (frame: Frame) => {
  const top = { u: 1, v: 0.64, z: 1.14 };
  const crown = project(frame, { ...top, z: top.z + 0.42 });
  const rib = (across: number) => {
    const foot = project(frame, {
      u: top.u + across,
      v: top.v + 0.36 - Math.abs(across) * 0.4,
      z: top.z,
    });
    return `M ${crown.x} ${crown.y} Q ${crown.x + (foot.x - crown.x) * 1.1} ${crown.y + 3} ${foot.x} ${foot.y}`;
  };
  return {
    shadow: box(frame, { u: 0.16, v: 0.16, w: 1.7, d: 1.62, h: 0 }).top,
    hall: box(frame, HALL),
    cornice: ledge(frame, HALL, { out: 0.05, h: 0.1 }),
    drum: cylinder(frame, { ...top, z: 0.84, r: 0.4, h: 0.3 }),
    dome: dome(frame, { ...top, r: 0.36, rise: 0.44 }),
    ribs: [-0.22, 0, 0.22].map(rib).join(" "),
    windows: WINDOWS.map((at) =>
      opening(
        frame,
        HALL,
        "left",
        { at, width: 0.14, bottom: 0.18, height: 0.28 },
        { arch: true },
      ),
    ),
    side: [0.14, 0.42, 0.7].map((at) =>
      opening(
        frame,
        HALL,
        "right",
        { at, width: 0.16, bottom: 0.18, height: 0.28 },
        { arch: true },
      ),
    ),
    portal: box(frame, PORTAL),
    lintel: ledge(frame, PORTAL, { out: 0.04, h: 0.08 }),
    arch: opening(
      frame,
      PORTAL,
      "left",
      { at: 0.14, width: 0.36, bottom: 0, height: 0.5 },
      { arch: true },
    ),
    door: opening(
      frame,
      PORTAL,
      "left",
      { at: 0.23, width: 0.18, bottom: 0, height: 0.32 },
      { arch: true },
    ),
    steps: box(frame, { u: 0.72, v: 1.32, w: 0.56, d: 0.16, h: 0.07 }),
    obelisk: obelisk(frame, { u: 0.26, v: 1.56, w: 0.2, h: 1.25 }),
    base: box(frame, { u: 0.21, v: 1.51, w: 0.3, d: 0.3, h: 0.08 }),
    glyphs: lineThrough([
      project(frame, { u: 0.35, v: 1.75, z: 0.25 }),
      project(frame, { u: 0.36, v: 1.74, z: 0.9 }),
    ]),
    plinth: box(frame, { ...CASE, z: 0, h: 0.14 }),
    glass: box(frame, CASE),
    // The jar inside, seen through the glass.
    jar: (() => {
      const { x, y } = project(frame, {
        u: CASE.u + CASE.w,
        v: CASE.v + CASE.d,
        z: CASE.z! + 0.05,
      });
      return `M ${x - 2} ${y} q -5 -4 0 -8 l 0 -2 l 4 0 l 0 2 q 5 4 0 8 Z`;
    })(),
  };
};

function Museum({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.hall} fill="world-terracotta" />
        {g.windows.map((d) => (
          <Shape key={d} d={d} fill="world-cream" shade="left" />
        ))}
        {g.side.map((d) => (
          <Shape key={d} d={d} fill="world-cream" shade="right" />
        ))}
        <Solid faces={g.cornice} fill="world-cream" top="world-sand" />
        <Shape d={g.drum.body} fill="world-cream" shade="left" />
        <Shape d={g.drum.top} fill="world-cream" shade="top" />
        <Shape d={g.dome} fill="world-glass" shade="top" />
        <g className="detail">
          <Line d={g.ribs} />
        </g>
        <Solid faces={g.portal} fill="world-cream" />
        <Shape d={g.arch} fill="world-sand" shade="left" />
        <Shape d={g.door} fill="world-shade" shade="left" />
        <Solid faces={g.lintel} fill="world-cream" />
        <Solid faces={g.steps} fill="world-cream" />
        <g className="detail">
          <Solid faces={g.base} fill="world-sand" />
        </g>
        <Shape points={g.obelisk.left} fill="world-sand" shade="left" />
        <Shape points={g.obelisk.right} fill="world-sand" shade="right" />
        <Shape points={g.obelisk.tipLeft} fill="world-lamp" shade="left" />
        <Shape points={g.obelisk.tipRight} fill="world-lamp" shade="right" />
        <g className="detail">
          <Line d={g.glyphs} />
          <Solid faces={g.plinth} fill="world-sand" />
          <Solid faces={g.glass} fill="world-glass" />
          <Shape d={g.jar} fill="world-coral" />
        </g>
      </g>
    </>
  );
}

export const MUSEUM: ArtEntry = {
  Art: Museum,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
