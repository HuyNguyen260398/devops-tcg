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
import { chalet, ChaletParts, Shadow } from "./parts";

// Graceful Degradation: an inn on a night the generator has failed. The
// upstairs windows are dark, but the door is open, lanterns hang beside it and
// the board outside offers a shorter menu. Guests still eat.
const INN: Block = { u: 0.35, v: 0.25, w: 1.25, d: 1.15, h: 1.05 };

const geometry = (frame: Frame) => {
  const windows = (bottom: number) =>
    [0.16, 0.5, 0.84].map((at) =>
      opening(frame, INN, "right", { at, width: 0.2, bottom, height: 0.22 }),
    );
  return {
    shadow: box(frame, { u: 0.35, v: 0.25, w: 1.4, d: 1.3, h: 0 }).top,
    inn: chalet(frame, INN, { rise: 0.48, axis: "v" }),
    door: opening(frame, INN, "left", {
      at: 0.46,
      width: 0.32,
      bottom: 0,
      height: 0.5,
    }),
    dark: [
      ...[0.2, 0.82].map((at) =>
        opening(frame, INN, "left", {
          at,
          width: 0.22,
          bottom: 0.72,
          height: 0.22,
        }),
      ),
    ],
    sideDark: windows(0.7),
    sideLit: windows(0.28).slice(1, 2),
    sideShut: [windows(0.28)[0], windows(0.28)[2]],
    lanterns: [0.62, 1.22].map((u) =>
      box(frame, { u, v: 1.42, z: 0.4, w: 0.12, d: 0.12, h: 0.17 }),
    ),
    board: {
      legs: box(frame, { u: 0.4, v: 1.72, w: 0.4, d: 0.06, h: 0.14 }),
      panel: box(frame, {
        u: 0.36,
        v: 1.72,
        z: 0.1,
        w: 0.48,
        d: 0.06,
        h: 0.42,
      }),
      lines: [0.3, 0.2].map((bottom, i) =>
        opening(
          frame,
          { u: 0.36, v: 1.72, z: 0.1, w: 0.48, d: 0.06, h: 0.42 },
          "left",
          {
            at: 0.08,
            width: i === 0 ? 0.32 : 0.2,
            bottom,
            height: 0.05,
          },
        ),
      ),
    },
    table: [
      box(frame, { u: 1.28, v: 1.66, w: 0.34, d: 0.2, h: 0.2 }),
      box(frame, { u: 1.2, v: 1.6, z: 0.2, w: 0.5, d: 0.32, h: 0.05 }),
    ],
  };
};

function LanternInn({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <ChaletParts part={g.inn} axis="v">
          <Shape d={g.door} fill="alpine-lamp" shade="left" />
          {g.dark.map((d) => (
            <Shape key={d} d={d} fill="alpine-timber" shade="left" />
          ))}
          {g.sideLit.map((d) => (
            <Shape key={d} d={d} fill="alpine-lamp" />
          ))}
          <g className="detail">
            {[...g.sideDark, ...g.sideShut].map((d) => (
              <Shape key={d} d={d} fill="alpine-timber" shade="right" />
            ))}
          </g>
        </ChaletParts>
        {g.lanterns.map((faces, i) => (
          <Solid key={i} faces={faces} fill="alpine-lamp" top="alpine-timber" />
        ))}
        <Solid faces={g.board.legs} fill="alpine-timber" />
        <Solid faces={g.board.panel} fill="alpine-timber" />
        <g className="detail">
          {g.board.lines.map((d) => (
            <Shape key={d} d={d} fill="alpine-snow" />
          ))}
        </g>
        {g.table.map((faces, i) => (
          <Solid key={i} faces={faces} fill="alpine-larch" />
        ))}
      </g>
    </>
  );
}

export const LANTERN_INN: ArtEntry = {
  Art: LanternInn,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
