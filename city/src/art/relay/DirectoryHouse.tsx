import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  flatBlock,
  FlatBlockParts,
  iwan,
  IwanParts,
  roofDome,
  Shadow,
} from "./parts";

// DNS: the scribe's directory house. A domed adobe house behind a tiled
// portal, with the great ledger open on a stand outside: ask the scribe a
// name and he reads you its address from the book.
const HOUSE: Block = { u: 0.2, v: 0.2, w: 1.5, d: 1.3, h: 1.0 };
const STAND: Block = { u: 1.3, v: 1.6, w: 0.3, d: 0.22, h: 0.32 };

const geometry = (frame: Frame) => {
  const z = STAND.h + 0.02;
  const page = (u0: number, u1: number, lift: number) => [
    project(frame, { u: u0, v: 1.58, z: z + lift }),
    project(frame, { u: u1, v: 1.58, z }),
    project(frame, { u: u1, v: 1.86, z }),
    project(frame, { u: u0, v: 1.86, z: z + lift }),
  ];
  return {
    shadow: box(frame, { ...HOUSE, h: 0 }).top,
    house: flatBlock(frame, HOUSE),
    portal: iwan(frame, HOUSE, "left", { at: 0.5, width: 0.5, height: 0.72 }),
    dome: roofDome(frame, { u: 0.95, v: 0.85, z: HOUSE.h }, 0.36, 0.7),
    windows: [0.3, 0.9].map((at) =>
      opening(
        frame,
        HOUSE,
        "right",
        { at, width: 0.14, bottom: 0.45, height: 0.26 },
        { pointed: true },
      ),
    ),
    stand: box(frame, STAND),
    pages: [page(1.26, 1.45, 0.06), page(1.64, 1.45, 0.06)],
  };
};

function DirectoryHouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.house} />
        <Shape d={g.dome} fill="relay-clay" shade="right" />
        <IwanParts part={g.portal} />
        <Solid faces={g.stand} fill="relay-timber" />
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="relay-clay" shade="right" />
          ))}
          {g.pages.map((points, i) => (
            <Shape key={i} points={points} fill="relay-road" shade="top" />
          ))}
        </g>
      </g>
    </>
  );
}

export const DIRECTORY_HOUSE: ArtEntry = {
  Art: DirectoryHouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const g = geometry(frame);
    const domeTop = project(frame, { u: 0.95, v: 0.85, z: HOUSE.h + 0.7 });
    return riseOf(frame, [g.house.rim.top, [domeTop]]);
  },
};
