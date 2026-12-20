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
import { Shape } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { Doorway, doorway, house, HouseParts, Shadow } from "./parts";

// AWS IAM Role: the office of appointments. Beside its door hangs a board
// of wooden name tags, one per post in the town (gatekeeper, clerk,
// carrier); whoever is handed a tag takes on that post's duties for as
// long as they hold it, and hands it back after.
const OFFICE: Block = { u: 0.25, v: 0.25, w: 1.5, d: 1.2, h: 0.95 };
const TAGS = [0.92, 1.04, 1.16, 1.28] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...OFFICE, h: 0 }).top,
  office: house(frame, OFFICE, { rise: 0.5 }),
  door: doorway(frame, OFFICE, "left", 0.35, 0.32),
  board: opening(frame, OFFICE, "left", {
    at: 0.85,
    width: 0.55,
    bottom: 0.3,
    height: 0.42,
  }),
  tags: [0.42, 0.56].flatMap((bottom) =>
    TAGS.map((at) =>
      opening(frame, OFFICE, "left", {
        at,
        width: 0.08,
        bottom,
        height: 0.11,
      }),
    ),
  ),
  windows: [0.3, 0.8].map((at) =>
    opening(frame, OFFICE, "right", {
      at,
      width: 0.18,
      bottom: 0.4,
      height: 0.2,
    }),
  ),
});

function Appointments({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <HouseParts part={g.office} />
        <Doorway part={g.door} cloth="castle-indigo" />
        <Shape d={g.board} fill="castle-timber" />
        <g className="detail">
          {g.tags.map((d) => (
            <Shape key={d} d={d} fill="castle-plaster" />
          ))}
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="castle-timber" shade="right" />
          ))}
        </g>
      </g>
    </>
  );
}

export const APPOINTMENTS: ArtEntry = {
  Art: Appointments,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
