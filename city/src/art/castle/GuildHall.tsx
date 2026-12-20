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
import {
  Banner,
  banner,
  Doorway,
  doorway,
  house,
  HouseParts,
  Shadow,
} from "./parts";

// RBAC: the guild hall with rank banners. Members are not given rights one
// by one; each holds a rank, and the banners out front, tallest for the
// masters and shortest for the apprentices, say what every rank may do.
const HALL: Block = { u: 0.2, v: 0.2, w: 1.6, d: 1.15, h: 0.9 };
const RANKS = [
  { u: 0.35, h: 1.45, cloth: "castle-gold" },
  { u: 0.95, h: 1.2, cloth: "castle-vermilion" },
  { u: 1.55, h: 0.95, cloth: "castle-indigo" },
] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...HALL, h: 0 }).top,
  hall: house(frame, HALL, { rise: 0.5 }),
  door: doorway(frame, HALL, "left", 0.65, 0.34),
  windows: [0.2, 1.15].map((at) =>
    opening(frame, HALL, "left", {
      at,
      width: 0.22,
      bottom: 0.4,
      height: 0.2,
    }),
  ),
  banners: RANKS.map(({ u, h }) =>
    banner(frame, { u, v: 1.62, h, length: h * 0.55 }),
  ),
});

function GuildHall({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <HouseParts part={g.hall} />
        <Doorway part={g.door} cloth="castle-indigo" />
        {g.banners.map((part, i) => (
          <Banner key={i} part={part} cloth={RANKS[i].cloth} />
        ))}
        <g className="detail">
          {g.windows.map((d) => (
            <Shape key={d} d={d} fill="castle-timber" />
          ))}
        </g>
      </g>
    </>
  );
}

export const GUILD_HALL: ArtEntry = {
  Art: GuildHall,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
