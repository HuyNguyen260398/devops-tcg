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
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { disc, lineTo, Shadow, spire, SpireParts } from "./parts";

// RTO / RPO: a clock tower with two dials that answer different questions.
// The gold one runs forward from the accident: how long until we are back? The
// blue one runs backward: how old is the last thing we saved? Neither hand
// moves the other.
const PLINTH: Block = { u: 0.3, v: 0.3, w: 1.4, d: 1.4, h: 0.2 };
const TOWER: Block = { u: 0.5, v: 0.5, z: 0.2, w: 1, d: 1, h: 1.75 };
const CORNICE: Block = { u: 0.4, v: 0.4, z: 1.95, w: 1.2, d: 1.2, h: 0.1 };
const DIAL = { z: 1.42, r: 0.38 } as const;

const geometry = (frame: Frame) => {
  const dial = (face: "left" | "right", hands: readonly [number, number]) => {
    const round = disc(
      frame,
      face,
      face === "left" ? { ...DIAL, u: 1, v: 1.5 } : { ...DIAL, u: 1.5, v: 1 },
    );
    const centre = round.spoke(0, 0);
    return {
      rim: round.rim(),
      plate: round.rim(0.8),
      hands: [
        lineTo(centre, round.spoke(hands[0], 0.45)),
        lineTo(centre, round.spoke(hands[1], 0.66)),
      ],
    };
  };
  return {
    shadow: box(frame, { ...PLINTH, h: 0 }).top,
    plinth: box(frame, PLINTH),
    tower: box(frame, TOWER),
    back: dial("left", [0.8, 0.62]),
    forward: dial("right", [0.12, 0.3]),
    door: opening(
      frame,
      TOWER,
      "left",
      { at: 0.35, width: 0.3, bottom: 0, height: 0.42 },
      { arch: true },
    ),
    slits: [0.2, 0.62].map((at) =>
      opening(frame, TOWER, "right", {
        at,
        width: 0.16,
        bottom: 0.3,
        height: 0.26,
      }),
    ),
    bands: (["left", "right"] as const).map((face) =>
      opening(frame, TOWER, face, {
        at: 0,
        width: 1,
        bottom: 0.72,
        height: 0.06,
      }),
    ),
    cornice: box(frame, CORNICE),
    spire: spire(frame, CORNICE, 0.85),
  };
};

function DialTower({ building }: ArtProps) {
  const g = geometry(plotFrame(building));
  const dials = [
    { ...g.back, fill: "alpine-water", shade: "left" },
    { ...g.forward, fill: "alpine-lamp", shade: "right" },
  ] as const;

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.plinth} fill="alpine-stone" />
        <Solid faces={g.tower} fill="alpine-stone" />
        <Shape d={g.door} fill="alpine-timber" shade="left" />
        {g.bands.map((d, i) => (
          <Shape
            key={d}
            d={d}
            fill="alpine-larch"
            shade={i === 0 ? "left" : "right"}
          />
        ))}
        {dials.map(({ rim, plate, hands, fill, shade }) => (
          <g key={fill}>
            <Shape points={rim} fill={fill} shade={shade} />
            <Shape points={plate} fill="alpine-snow" />
            {hands.map((d) => (
              <Line key={d} d={d} />
            ))}
          </g>
        ))}
        <g className="detail">
          {g.slits.map((d) => (
            <Shape key={d} d={d} fill="alpine-timber" shade="right" />
          ))}
        </g>
        <Solid faces={g.cornice} fill="alpine-timber" />
        <SpireParts part={g.spire} />
      </g>
    </>
  );
}

export const DIAL_TOWER: ArtEntry = {
  Art: DialTower,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
