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
import { Doorway, doorway, house, HouseParts, Shadow } from "./parts";

// The seal offices, where letters are sealed so only their addressee can
// open them and a seal proves who sent them. SSL is the old office, small
// and weathered under a faded seal; TLS is the new one that replaced it,
// larger, crisp and gilded. The house steward's office (Private CA) seals
// for the household only, behind its own fence.
interface Spec {
  readonly block: Block;
  readonly rise: number;
  readonly door: number;
  readonly seal: string;
  readonly cloth: string;
  readonly wall: string;
  readonly fence?: Block;
  readonly cracked?: boolean;
}

const geometry = (frame: Frame, spec: Spec) => {
  const { block } = spec;
  const signAt = spec.door - 0.05;
  return {
    shadow: box(frame, { ...block, h: 0 }).top,
    house: house(frame, block, { rise: spec.rise }),
    door: doorway(frame, block, "left", spec.door, 0.3),
    sign: opening(frame, block, "left", {
      at: signAt,
      width: 0.4,
      bottom: block.h - 0.3,
      height: 0.22,
    }),
    seal: opening(frame, block, "left", {
      at: signAt + 0.13,
      width: 0.14,
      bottom: block.h - 0.27,
      height: 0.16,
    }),
    windows: [0.25, block.d - 0.45].map((at) =>
      opening(frame, block, "right", {
        at,
        width: 0.2,
        bottom: 0.4,
        height: 0.2,
      }),
    ),
    fence: spec.fence ? box(frame, spec.fence) : undefined,
    crack: spec.cracked
      ? opening(frame, block, "left", {
          at: 0.15,
          width: 0.01,
          bottom: 0.3,
          height: 0.3,
        })
      : undefined,
  };
};

const entry = (spec: Spec): ArtEntry => {
  function SealOffice({ building }: ArtProps) {
    const g = geometry(plotFrame(building), spec);

    return (
      <>
        <Shadow points={g.shadow} />
        <g className="building-body">
          <HouseParts part={g.house} wall={spec.wall} />
          <Doorway part={g.door} cloth={spec.cloth} />
          <Shape d={g.sign} fill="castle-timber" />
          <Shape d={g.seal} fill={spec.seal} />
          {g.fence && <Solid faces={g.fence} fill="castle-timber" />}
          <g className="detail">
            {g.windows.map((d) => (
              <Shape key={d} d={d} fill="castle-timber" shade="right" />
            ))}
            {g.crack && <Line d={g.crack} />}
          </g>
        </g>
      </>
    );
  }

  return {
    Art: SealOffice,
    top: (building: WorldBuilding) => {
      const frame = plotFrame(building);
      return riseOf(frame, polysIn(geometry(frame, spec)));
    },
  };
};

export const OLD_SEAL_OFFICE = entry({
  block: { u: 0.45, v: 0.45, w: 1.1, d: 1.0, h: 0.85 },
  rise: 0.42,
  door: 0.5,
  seal: "castle-stone",
  cloth: "castle-stone",
  wall: "castle-stone",
  cracked: true,
});

export const NEW_SEAL_OFFICE = entry({
  block: { u: 0.25, v: 0.25, w: 1.5, d: 1.3, h: 1.05 },
  rise: 0.55,
  door: 0.75,
  seal: "castle-gold",
  cloth: "castle-vermilion",
  wall: "castle-plaster",
});

export const STEWARD_SEAL_OFFICE = entry({
  block: { u: 0.3, v: 0.2, w: 1.3, d: 1.1, h: 0.9 },
  rise: 0.48,
  door: 0.6,
  seal: "castle-vermilion",
  cloth: "castle-indigo",
  wall: "castle-plaster",
  fence: { u: 0.15, v: 1.7, w: 1.7, d: 0.08, h: 0.32 },
});
