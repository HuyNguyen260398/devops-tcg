import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  polysIn,
  project,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { house, HouseParts, Shadow } from "./parts";

// AWS IAM Policy: the rulebook archive. A thick-walled kura storehouse on
// a stone base, with a heavy door and one small barred window: inside are
// the written rules of who may do what, to which, kept safe and consulted
// before anyone acts.
const BASE: Block = { u: 0.35, v: 0.3, w: 1.3, d: 1.35, h: 0.3 };
const STORE: Block = { u: 0.35, v: 0.3, z: 0.3, w: 1.3, d: 1.35, h: 1.15 };

const geometry = (frame: Frame) => {
  const window = { at: 0.3, width: 0.3, bottom: 0.75, height: 0.22 };
  const bars = [0.38, 0.45, 0.52].map((at) => {
    const a = project(frame, {
      u: STORE.u + at,
      v: STORE.v + STORE.d,
      z: (STORE.z ?? 0) + window.bottom,
    });
    const b = project(frame, {
      u: STORE.u + at,
      v: STORE.v + STORE.d,
      z: (STORE.z ?? 0) + window.bottom + window.height,
    });
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  });
  return {
    shadow: box(frame, { ...BASE, h: 0 }).top,
    base: box(frame, BASE),
    store: house(frame, STORE, { rise: 0.42, overhang: 0.1 }),
    frame: opening(frame, STORE, "left", {
      at: 0.68,
      width: 0.46,
      bottom: 0,
      height: 0.68,
    }),
    door: opening(frame, STORE, "left", {
      at: 0.74,
      width: 0.34,
      bottom: 0,
      height: 0.6,
    }),
    window: opening(frame, STORE, "left", window),
    bars,
    steps: box(frame, { u: 1.0, v: 1.65, w: 0.5, d: 0.22, h: 0.15 }),
    band: box(frame, { ...STORE, z: (STORE.z ?? 0) + 0.18, h: 0.08 }),
  };
};

function RulebookArchive({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.base} fill="castle-stone" />
        <HouseParts part={g.store} base="castle-roof" />
        <Shape d={g.frame} fill="castle-roof" />
        <Shape d={g.door} fill="castle-timber" shade="left" />
        <Shape d={g.window} fill="castle-timber" />
        <Solid faces={g.steps} fill="castle-stone" />
        <g className="detail">
          {g.bars.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
      </g>
    </>
  );
}

export const RULEBOOK_ARCHIVE: ArtEntry = {
  Art: RulebookArchive,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
