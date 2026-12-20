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
import { Shape } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { flatBlock, FlatBlockParts, roofDome, Shadow } from "./parts";

// CDN: a chain of small depots along the road. Three identical domed
// storehouses step out along the caravan road, each stocked from the main
// warehouse, so a traveller collects from whichever is nearest instead of
// riding back to the source.
const DEPOTS: readonly Block[] = [0, 1, 2].map((i) => ({
  u: 0.06 + 0.66 * i,
  v: 0.3,
  w: 0.5,
  d: 0.5,
  h: 0.48,
}));

const top = ({ u, v, w, d, h }: Block) => ({
  u: u + w / 2,
  v: v + d / 2,
  z: h,
});

const geometry = (frame: Frame) =>
  DEPOTS.map((block) => ({
    shadow: box(frame, { ...block, h: 0 }).top,
    house: flatBlock(frame, block),
    dome: roofDome(frame, top(block), 0.2, 0.42),
    door: opening(
      frame,
      block,
      "left",
      { at: 0.17, width: 0.16, bottom: 0, height: 0.3 },
      { pointed: true },
    ),
    hatch: opening(frame, block, "right", {
      at: 0.18,
      width: 0.14,
      bottom: 0.2,
      height: 0.12,
    }),
  }));

function Depots({ building }: ArtProps) {
  const depots = geometry(plotFrame(building));

  return (
    <>
      {depots.map((depot, i) => (
        <Shadow key={i} points={depot.shadow} />
      ))}
      <g className="building-body">
        {depots.map((depot, i) => (
          <g key={i}>
            <FlatBlockParts part={depot.house} />
            <Shape d={depot.dome} fill="relay-clay" shade="right" />
            <Shape d={depot.door} fill="relay-timber" shade="left" />
            <g className="detail">
              <Shape d={depot.hatch} fill="relay-timber" shade="right" />
            </g>
          </g>
        ))}
      </g>
    </>
  );
}

export const DEPOTS_ENTRY: ArtEntry = {
  Art: Depots,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const tops = DEPOTS.map((block) => {
      const { u, v, z } = top(block);
      return project(frame, { u, v, z: z + 0.42 });
    });
    return riseOf(frame, [
      tops,
      ...geometry(frame).map(({ house }) => house.rim.top),
    ]);
  },
};
