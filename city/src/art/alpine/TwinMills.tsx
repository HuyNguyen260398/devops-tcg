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
import { chalet, ChaletParts, disc, lineTo, Shadow } from "./parts";

// Redundancy: two watermills on one stream, built alike and doing the same
// job. Stop either wheel and the village still has flour. What they share is
// the stream, which is the part to worry about.
const HOUSES: readonly Block[] = [
  { u: 0.2, v: 0.3, w: 0.62, d: 0.95, h: 0.7 },
  { u: 1.2, v: 0.3, w: 0.62, d: 0.95, h: 0.7 },
];
const STREAM: Block = { u: 0.02, v: 1.36, w: 1.96, d: 0.4, h: 0.05 };
const WHEEL = { v: 1.5, z: 0.42, r: 0.36 } as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { u: 0.2, v: 0.3, w: 1.75, d: 1.1, h: 0 }).top,
  stream: box(frame, STREAM),
  banks: [
    box(frame, { ...STREAM, v: 1.28, d: 0.08, h: 0.12 }),
    box(frame, { ...STREAM, v: 1.76, d: 0.08, h: 0.12 }),
  ],
  mills: HOUSES.map((block) => {
    const wheel = disc(frame, "left", { ...WHEEL, u: block.u + block.w / 2 });
    return {
      house: chalet(frame, block, {
        rise: 0.36,
        axis: "v",
        overhang: 0.12,
        weights: 2,
      }),
      loft: opening(frame, block, "left", {
        at: 0.22,
        width: 0.18,
        bottom: 0.48,
        height: 0.16,
      }),
      window: opening(frame, block, "right", {
        at: 0.35,
        width: 0.22,
        bottom: 0.32,
        height: 0.22,
      }),
      rim: wheel.rim(),
      inner: wheel.rim(0.72),
      spokes: [0, 1, 2, 3].map((i) =>
        lineTo(wheel.spoke(i / 8), wheel.spoke(i / 8 + 0.5)),
      ),
    };
  }),
});

function TwinMills({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        {g.mills.map(({ house, loft, window }, i) => (
          <ChaletParts key={i} part={house} axis="v">
            <Shape d={loft} fill="alpine-lamp" shade="left" />
            <g className="detail">
              <Shape d={window} fill="alpine-lamp" shade="right" />
            </g>
          </ChaletParts>
        ))}
        <Solid faces={g.banks[0]} fill="alpine-stone" />
        <Solid faces={g.stream} fill="alpine-water" />
        {g.mills.map(({ rim, inner, spokes }, i) => (
          <g key={i}>
            <Shape points={rim} fill="alpine-larch" shade="left" />
            <Shape points={inner} fill="alpine-snow" shade="left" />
            {spokes.map((d) => (
              <Line key={d} d={d} />
            ))}
          </g>
        ))}
        <Solid faces={g.banks[1]} fill="alpine-stone" />
      </g>
    </>
  );
}

export const TWIN_MILLS: ArtEntry = {
  Art: TwinMills,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
