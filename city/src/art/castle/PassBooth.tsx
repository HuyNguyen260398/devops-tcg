import type { WorldBuilding } from "@/lib/world";
import {
  box,
  hip,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { Shadow } from "./parts";

// JWT: the travel-pass stamping booth. A little roofed booth where a
// clerk writes out a pass, stamps it with the office seal and hands it
// over; the traveller shows it at every checkpoint after, and the seal
// alone proves it is genuine without a trip back to the booth.
const DECK: Block = { u: 0.3, v: 0.3, w: 1.4, d: 1.3, h: 0.08 };
const COUNTER: Block = { u: 0.4, v: 1.2, z: 0.08, w: 1.2, d: 0.3, h: 0.32 };
const POST_H = 0.95;
const ROOF: Block = { u: 0.22, v: 0.22, z: 1.03, w: 1.56, d: 1.46, h: 0.05 };
const BACK = [
  { u: 0.35, v: 0.35 },
  { u: 1.6, v: 0.35 },
] as const;
const FRONT = [
  { u: 0.35, v: 1.5 },
  { u: 1.6, v: 1.5 },
] as const;

const geometry = (frame: Frame) => {
  const post = ({ u, v }: { u: number; v: number }) =>
    box(frame, { u, v, z: DECK.h, w: 0.06, d: 0.06, h: POST_H });
  const top = (COUNTER.z ?? 0) + COUNTER.h;
  return {
    shadow: box(frame, { ...DECK, h: 0 }).top,
    deck: box(frame, DECK),
    back: BACK.map(post),
    screen: box(frame, { u: 0.4, v: 0.38, z: 0.08, w: 1.2, d: 0.05, h: 0.7 }),
    counter: box(frame, COUNTER),
    passes: [0, 1, 2].map((i) =>
      box(frame, {
        u: 0.55,
        v: 1.26,
        z: top + i * 0.03,
        w: 0.3,
        d: 0.2,
        h: 0.03,
      }),
    ),
    stamp: box(frame, { u: 1.1, v: 1.28, z: top, w: 0.12, d: 0.12, h: 0.1 }),
    pad: box(frame, { u: 1.3, v: 1.28, z: top, w: 0.18, d: 0.14, h: 0.02 }),
    front: FRONT.map(post),
    eave: box(frame, ROOF),
    roof: hip(frame, ROOF, 0.4),
  };
};

const SHADES = ["top", "top", "left", "right"] as const;

function PassBooth({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <Solid faces={g.deck} fill="castle-timber" />
        {g.back.map((faces, i) => (
          <Solid key={i} faces={faces} fill="castle-timber" />
        ))}
        <Solid faces={g.screen} fill="castle-plaster" />
        <Solid faces={g.counter} fill="castle-timber" />
        <g className="detail">
          {g.passes.map((faces, i) => (
            <Solid key={i} faces={faces} fill="castle-plaster" />
          ))}
          <Solid faces={g.stamp} fill="castle-timber" />
          <Solid faces={g.pad} fill="castle-vermilion" />
        </g>
        {g.front.map((faces, i) => (
          <Solid key={i} faces={faces} fill="castle-timber" />
        ))}
        <Solid faces={g.eave} fill="castle-roof" />
        {g.roof.map((points, i) => (
          <Shape key={i} points={points} fill="castle-roof" shade={SHADES[i]} />
        ))}
      </g>
    </>
  );
}

export const PASS_BOOTH: ArtEntry = {
  Art: PassBooth,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
