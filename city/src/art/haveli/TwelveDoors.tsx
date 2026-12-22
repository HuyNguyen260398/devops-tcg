import type { WorldBuilding } from "@/lib/world";
import {
  box,
  dome,
  opening,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { chhatri, ChhatriParts, ledge, Shadow } from "./parts";

// 12-Factor App: a baradari, the garden pavilion named for its twelve doors,
// three to a side. It keeps nothing inside, so anyone may use it and leave it
// as they found it.
const PLINTH: Block = { u: 0.16, v: 0.16, w: 1.6, d: 1.6, h: 0.16 };
const HALL: Block = { u: 0.32, v: 0.32, z: 0.16, w: 1.28, d: 1.28, h: 0.74 };
const DOORS = [0.13, 0.52, 0.91];

const geometry = (frame: Frame) => {
  const doors = (face: "left" | "right") =>
    DOORS.map((at) =>
      opening(
        frame,
        HALL,
        face,
        { at, width: 0.24, bottom: 0, height: 0.42 },
        { arch: true },
      ),
    );
  const corner = (u: number, v: number) => ({
    drum: box(frame, { u, v, z: 0.98, w: 0.24, d: 0.24, h: 0.08 }),
    cap: dome(frame, {
      u: u + 0.12,
      v: v + 0.12,
      z: 1.06,
      r: 0.1,
      rise: 0.22,
      point: 0.7,
    }),
  });
  return {
    shadow: box(frame, { u: 0.16, v: 0.16, w: 1.76, d: 1.74, h: 0 }).top,
    plinth: box(frame, PLINTH),
    steps: [
      box(frame, { u: 0.74, v: 1.76, w: 0.44, d: 0.16, h: 0.08 }),
      box(frame, { u: 1.76, v: 0.74, w: 0.16, d: 0.44, h: 0.08 }),
    ],
    hall: box(frame, HALL),
    left: doors("left"),
    right: doors("right"),
    roof: ledge(frame, HALL, { out: 0.08, h: 0.08 }),
    kiosk: chhatri(frame, { u: 0.7, v: 0.7, z: 0.98, w: 0.52, h: 0.3 }),
    corners: [corner(0.3, 0.3), corner(1.38, 0.3), corner(0.3, 1.38)],
    front: corner(1.38, 1.38),
  };
};

function TwelveDoors({ building }: ArtProps) {
  const g = geometry(plotFrame(building));
  const cap = ({ drum, cap: crown }: (typeof g)["front"]) => (
    <>
      <Solid faces={drum} fill="haveli-lime" />
      <Shape d={crown} fill="haveli-lime" shade="top" />
    </>
  );

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.plinth} fill="haveli-lime" />
        {g.steps.map((faces, i) => (
          <Solid key={i} faces={faces} fill="haveli-lime" />
        ))}
        <Solid faces={g.hall} fill="haveli-pink" />
        {(["left", "right"] as const).map((face) =>
          g[face].map((d) => (
            <Shape key={d} d={d} fill="haveli-shade" shade={face} />
          )),
        )}
        <Solid faces={g.roof} fill="haveli-lime" />
        <g className="detail">
          {g.corners.map((part, i) => (
            <g key={i}>{cap(part)}</g>
          ))}
        </g>
        <ChhatriParts part={g.kiosk} fill="haveli-rose" />
        <g className="detail">{cap(g.front)}</g>
      </g>
    </>
  );
}

export const TWELVE_DOORS: ArtEntry = {
  Art: TwelveDoors,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
