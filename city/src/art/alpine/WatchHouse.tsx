import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { chalet, ChaletParts, Shadow, spire, SpireParts } from "./parts";

// High Availability: a watch-house whose lamp never goes out. Two lamps
// stand in the lamp room, one to each side, so a traveller in the pass sees
// a light while the other is being trimmed: a second copy, ready to take
// over, with at most a flicker between them. The keeper's chalet leans
// against the tower.
const TOWER: Block = { u: 0.3, v: 0.3, w: 0.9, d: 0.9, h: 1.55 };
const GALLERY: Block = { u: 0.18, v: 0.18, z: 1.55, w: 1.14, d: 1.14, h: 0.16 };
const LAMP_ROOM: Block = {
  u: 0.36,
  v: 0.36,
  z: 1.71,
  w: 0.78,
  d: 0.78,
  h: 0.5,
};
const EAVE: Block = { u: 0.22, v: 0.22, z: 2.21, w: 1.06, d: 1.06, h: 0.06 };
const LODGE: Block = { u: 1.2, v: 0.5, w: 0.56, d: 1.1, h: 0.55 };

const geometry = (frame: Frame) => {
  const lamp = (face: "left" | "right", inset: number) =>
    opening(frame, LAMP_ROOM, face, {
      at: 0.14 + inset,
      width: 0.5 - inset * 2,
      bottom: 0.08 + inset,
      height: 0.34 - inset * 2,
    });
  return {
    shadow: box(frame, { u: 0.3, v: 0.3, w: 1.5, d: 1.35, h: 0 }).top,
    tower: box(frame, TOWER),
    gallery: box(frame, GALLERY),
    lampRoom: box(frame, LAMP_ROOM),
    lamps: [lamp("left", 0), lamp("right", 0)],
    flames: [lamp("left", 0.12), lamp("right", 0.12)],
    eave: box(frame, EAVE),
    spire: spire(frame, EAVE, 0.6),
    lodge: chalet(frame, LODGE, { rise: 0.24, axis: "v", overhang: 0.12 }),
    lodgeDoor: opening(frame, LODGE, "left", {
      at: 0.17,
      width: 0.22,
      bottom: 0,
      height: 0.4,
    }),
    slits: [0.35, 0.95].map((bottom) =>
      opening(frame, TOWER, "left", {
        at: 0.36,
        width: 0.16,
        bottom,
        height: 0.24,
      }),
    ),
    lodgeWindows: [0.2, 0.65].map((at) =>
      opening(frame, LODGE, "right", {
        at,
        width: 0.2,
        bottom: 0.26,
        height: 0.18,
      }),
    ),
  };
};

function WatchHouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.tower} fill="alpine-stone" />
        <g className="detail">
          {g.slits.map((d) => (
            <Shape key={d} d={d} fill="alpine-timber" shade="left" />
          ))}
        </g>
        <Solid faces={g.gallery} fill="alpine-timber" />
        <Solid faces={g.lampRoom} fill="alpine-larch" />
        {g.lamps.map((d) => (
          <Shape key={d} d={d} fill="alpine-lamp" />
        ))}
        <g className="detail">
          {g.flames.map((d) => (
            <Shape key={d} d={d} fill="alpine-snow" />
          ))}
        </g>
        <Solid faces={g.eave} fill="alpine-shingle" />
        <SpireParts part={g.spire} />
        <ChaletParts part={g.lodge} axis="v">
          <Shape d={g.lodgeDoor} fill="alpine-timber" shade="left" />
          <g className="detail">
            {g.lodgeWindows.map((d) => (
              <Shape key={d} d={d} fill="alpine-lamp" shade="right" />
            ))}
          </g>
        </ChaletParts>
      </g>
    </>
  );
}

export const WATCH_HOUSE: ArtEntry = {
  Art: WatchHouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
