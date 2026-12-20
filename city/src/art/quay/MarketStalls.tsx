import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import { box, plotFrame, project, riseOf, type Frame } from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// AWS Stateless Services: market stalls anyone can staff. Two identical
// canvas-roofed stalls on the quay with nothing kept behind the counter
// overnight, so any trader can take any stall in the morning and serve
// the next customer: no stall remembers the last one.
const STALLS = [0.08, 1.26] as const;
const W = 0.64;
const V_BACK = 0.45;
const V_FRONT = 1.55;
const POST_H = 0.95;
const STRIPES = [0.16, 0.32, 0.48] as const;

const stall = (frame: Frame, u: number) => {
  const post = (pu: number, pv: number, h: number) =>
    box(frame, { u: pu, v: pv, w: 0.05, d: 0.05, h });
  const roof = (along: number, v: number, z: number) =>
    project(frame, { u: u + along, v, z });
  const high = POST_H + 0.08;
  const low = POST_H - 0.18;

  return {
    shadow: box(frame, { u, v: V_BACK, w: W, d: V_FRONT - V_BACK, h: 0 }).top,
    back: [post(u, V_BACK, high), post(u + W - 0.05, V_BACK, high)],
    counter: box(frame, { u: u + 0.04, v: 1.1, w: W - 0.08, d: 0.3, h: 0.3 }),
    goods: [
      box(frame, { u: u + 0.12, v: 1.16, z: 0.3, w: 0.18, d: 0.16, h: 0.1 }),
      box(frame, { u: u + 0.36, v: 1.16, z: 0.3, w: 0.16, d: 0.16, h: 0.1 }),
    ],
    front: [
      post(u, V_FRONT - 0.05, low),
      post(u + W - 0.05, V_FRONT - 0.05, low),
    ],
    canopy: [
      roof(0, V_BACK - 0.05, high),
      roof(W, V_BACK - 0.05, high),
      roof(W, V_FRONT + 0.1, low - 0.06),
      roof(0, V_FRONT + 0.1, low - 0.06),
    ],
    stripes: STRIPES.map((along) => {
      const a = roof(along, V_BACK - 0.05, high);
      const b = roof(along, V_FRONT + 0.1, low - 0.06);
      return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
    }),
  };
};

const geometry = (frame: Frame) => STALLS.map((u) => stall(frame, u));

function MarketStalls({ building }: ArtProps) {
  const stalls = geometry(plotFrame(building));

  return (
    <>
      {stalls.map((s, i) => (
        <polygon
          key={i}
          className="building-shadow"
          points={pointsAttr(s.shadow)}
        />
      ))}
      <g className="building-body">
        {stalls.map((s, i) => (
          <g key={i}>
            {s.back.map((faces, j) => (
              <Solid key={j} faces={faces} fill="quay-timber" />
            ))}
            <Solid faces={s.counter} fill="quay-timber" />
            <g className="detail">
              {s.goods.map((faces, j) => (
                <Solid
                  key={j}
                  faces={faces}
                  fill={j === 0 ? "quay-shutter" : "quay-brick"}
                />
              ))}
            </g>
            {s.front.map((faces, j) => (
              <Solid key={j} faces={faces} fill="quay-timber" />
            ))}
            <Shape points={s.canopy} fill="quay-sail" shade="top" />
            <g className="detail">
              {s.stripes.map((d) => (
                <Line key={d} d={d} />
              ))}
            </g>
          </g>
        ))}
      </g>
    </>
  );
}

export const MARKET_STALLS: ArtEntry = {
  Art: MarketStalls,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(
      frame,
      geometry(frame).flatMap((s) => [s.canopy]),
    );
  },
};
