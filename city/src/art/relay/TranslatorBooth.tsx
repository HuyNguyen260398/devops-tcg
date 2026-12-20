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
import { flatBlock, FlatBlockParts, roofDome, Shadow } from "./parts";

// gRPC: the translator's booth with a fixed phrasebook. A small tiled
// kiosk under a turquoise dome, with a counter at its window and the
// phrasebook open on it: both sides agree the phrases in advance, so
// every exchange is quick and nothing is lost in translation.
const KIOSK: Block = { u: 0.5, v: 0.45, w: 0.95, d: 0.95, h: 0.8 };
const COUNTER: Block = { u: 0.62, v: 1.4, z: 0.3, w: 0.72, d: 0.16, h: 0.06 };
const DOME_AT = { u: 0.975, v: 0.925, z: KIOSK.h } as const;
const DOME_RISE = 0.75;

const geometry = (frame: Frame) => {
  const z = (COUNTER.z ?? 0) + COUNTER.h;
  const cover = (u0: number, u1: number) => [
    project(frame, { u: u0, v: 1.42, z: z + 0.04 }),
    project(frame, { u: u1, v: 1.42, z }),
    project(frame, { u: u1, v: 1.55, z }),
    project(frame, { u: u0, v: 1.55, z: z + 0.04 }),
  ];
  return {
    shadow: box(frame, { ...KIOSK, h: 0 }).top,
    kiosk: flatBlock(frame, KIOSK),
    band: box(frame, { ...KIOSK, z: KIOSK.h - 0.14, h: 0.1 }),
    dome: roofDome(frame, DOME_AT, 0.38, DOME_RISE),
    window: opening(
      frame,
      KIOSK,
      "left",
      { at: 0.16, width: 0.62, bottom: 0.3, height: 0.36 },
      { pointed: true },
    ),
    door: opening(
      frame,
      KIOSK,
      "right",
      { at: 0.32, width: 0.3, bottom: 0, height: 0.48 },
      { pointed: true },
    ),
    counter: box(frame, COUNTER),
    book: [cover(0.88, 0.98), cover(1.08, 0.98)],
  };
};

function TranslatorBooth({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.kiosk} />
        <Solid faces={g.band} fill="relay-tile" />
        <Shape d={g.dome} fill="relay-tile" shade="right" />
        <Shape d={g.window} fill="relay-clay" shade="left" />
        <Shape d={g.door} fill="relay-timber" shade="right" />
        <Solid faces={g.counter} fill="relay-timber" />
        <g className="detail">
          {g.book.map((points, i) => (
            <Shape key={i} points={points} fill="relay-lapis" shade="top" />
          ))}
        </g>
      </g>
    </>
  );
}

export const TRANSLATOR_BOOTH: ArtEntry = {
  Art: TranslatorBooth,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const crown = project(frame, { ...DOME_AT, z: DOME_AT.z + DOME_RISE });
    return riseOf(frame, [[crown], geometry(frame).kiosk.rim.top]);
  },
};
