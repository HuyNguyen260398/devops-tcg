import type { WorldBuilding } from "@/lib/world";
import { box, hull, plotFrame, riseOf, type Block, type Frame } from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// Kubernetes Pod: a caïque made fast stern-first in its basin. One small
// boat with a wheelhouse and two crates on deck: the crates are the
// containers that share the pod, sailing and berthing together.
const BOAT = {
  u: 0.15,
  v: 0.6,
  length: 1.7,
  beam: 0.62,
  freeboard: 0.32,
  sheer: 0.28,
} as const;
const DECK = BOAT.freeboard;
const wheelhouse: Block = {
  u: 0.3,
  v: 0.68,
  z: DECK,
  w: 0.38,
  d: 0.46,
  h: 0.36,
};
const crates: readonly Block[] = [
  { u: 0.85, v: 0.72, z: DECK, w: 0.24, d: 0.24, h: 0.2 },
  { u: 1.14, v: 0.84, z: DECK, w: 0.24, d: 0.24, h: 0.2 },
];

const geometry = (frame: Frame) => {
  const stern = box(frame, { u: 0.15, v: 0.91, z: DECK, w: 0, d: 0, h: 0 })
    .top[0];
  const quay = box(frame, { u: 0, v: 0.91, z: 0.12, w: 0, d: 0, h: 0 }).top[0];

  return {
    // In the mixed city the boat has no harbour round it, so its plot is a
    // small stone-edged basin of its own.
    basin: box(frame, { u: 0.06, v: 0.06, w: 1.88, d: 1.88, h: 0 }).top,
    hull: hull(frame, BOAT),
    wheelhouse: box(frame, wheelhouse),
    roof: box(frame, { ...wheelhouse, z: DECK + wheelhouse.h, h: 0.05 }),
    crates: crates.map((crate) => box(frame, crate)),
    rope: `M ${stern.x} ${stern.y} Q ${(stern.x + quay.x) / 2} ${Math.max(stern.y, quay.y) + 6} ${quay.x} ${quay.y}`,
  };
};

function CaiqueAtBerth({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shape points={g.basin} fill="harbour-sea" className="harbour-basin" />
      <g className="building-body">
        <Shape d={g.hull.side} fill="harbour-trim" shade="left" />
        <Shape points={g.hull.deck} fill="harbour-wood" shade="top" />
        <Line d={g.hull.stripe} />
        <Solid faces={g.wheelhouse} fill="harbour-wall" />
        <Solid faces={g.roof} fill="harbour-trim" />
        {g.crates.map((crate) => (
          <Solid key={crate.top.join()} faces={crate} fill="harbour-accent" />
        ))}
        <Line className="detail" d={g.rope} />
      </g>
    </>
  );
}

export const CAIQUE_AT_BERTH: ArtEntry = {
  Art: CaiqueAtBerth,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    const g = geometry(frame);
    return riseOf(frame, [g.roof.top, g.hull.deck]);
  },
};
