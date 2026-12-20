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
import { chalet, ChaletParts, lineTo, Shadow } from "./parts";

// Self-Healing: the roof-mender's workshop. A broken shingle is never glued;
// it comes off and a new one from the stack goes on, the same shape as the
// last. The pale patch is today's. Somebody still ought to ask why it is
// always that corner.
const SHOP: Block = { u: 0.25, v: 0.25, w: 1.05, d: 1.2, h: 0.75 };
const RISE = 0.42;
const OVER = 0.16;

const geometry = (frame: Frame) => {
  // A point on the near slope: `along` the ridge, `out` from it (0..1).
  const mid = SHOP.u + SHOP.w / 2;
  const reach = SHOP.w / 2 + OVER;
  const slope = (along: number, out: number) =>
    project(frame, {
      u: mid + reach * out,
      v: along,
      z: SHOP.h + RISE + 0.07 - (RISE / (SHOP.w / 2)) * reach * out,
    });
  const patch = (v: number, out: number) => [
    slope(v, out),
    slope(v + 0.24, out),
    slope(v + 0.24, out + 0.24),
    slope(v, out + 0.24),
  ];
  const rail = (v: number) => ({
    foot: project(frame, { u: 1.85, v, z: 0 }),
    head: project(frame, { u: 1.42, v, z: 0.86 }),
  });
  const rails = [rail(0.5), rail(0.72)];
  const rung = (t: number) => {
    const [a, b] = rails.map(({ foot, head }) => ({
      x: foot.x + (head.x - foot.x) * t,
      y: foot.y + (head.y - foot.y) * t,
    }));
    return lineTo(a, b);
  };
  return {
    shadow: box(frame, { u: 0.25, v: 0.25, w: 1.25, d: 1.35, h: 0 }).top,
    shop: chalet(frame, SHOP, {
      rise: RISE,
      axis: "v",
      overhang: OVER,
      weights: 0,
    }),
    patches: [patch(0.95, 0.48), patch(1.19, 0.48), patch(1.07, 0.72)],
    door: opening(frame, SHOP, "left", {
      at: 0.14,
      width: 0.5,
      bottom: 0,
      height: 0.5,
    }),
    window: opening(frame, SHOP, "left", {
      at: 0.76,
      width: 0.18,
      bottom: 0.34,
      height: 0.2,
    }),
    sideWindow: opening(frame, SHOP, "right", {
      at: 0.8,
      width: 0.24,
      bottom: 0.3,
      height: 0.2,
    }),
    rails: rails.map(({ foot, head }) => lineTo(foot, head)),
    rungs: [0.2, 0.4, 0.6, 0.8].map(rung),
    stack: [0, 0.08, 0.16, 0.24].map((z, i) =>
      box(frame, {
        u: 1.36 + (i % 2) * 0.04,
        v: 1.5,
        z,
        w: 0.36,
        d: 0.3,
        h: 0.08,
      }),
    ),
    scrap: [
      box(frame, { u: 0.5, v: 1.68, w: 0.28, d: 0.2, h: 0.05 }),
      box(frame, { u: 0.62, v: 1.62, z: 0.05, w: 0.26, d: 0.2, h: 0.05 }),
    ],
  };
};

function RoofMender({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <ChaletParts part={g.shop} axis="v">
          <Shape d={g.door} fill="alpine-timber" shade="left" />
          <Shape d={g.window} fill="alpine-lamp" shade="left" />
          <g className="detail">
            <Shape d={g.sideWindow} fill="alpine-lamp" shade="right" />
          </g>
        </ChaletParts>
        {g.patches.map((points, i) => (
          <Shape key={i} points={points} fill="alpine-lamp" shade="right" />
        ))}
        {[...g.rails, ...g.rungs].map((d) => (
          <Line key={d} d={d} />
        ))}
        {g.stack.map((faces, i) => (
          <Solid key={i} faces={faces} fill="alpine-lamp" />
        ))}
        {g.scrap.map((faces, i) => (
          <Solid key={i} faces={faces} fill="alpine-shingle" />
        ))}
      </g>
    </>
  );
}

export const ROOF_MENDER: ArtEntry = {
  Art: RoofMender,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, polysIn(geometry(frame)));
  },
};
