import type { District } from "@/data/districts";
import { BRIDGES } from "@/data/roads";
import { districtGround } from "@/lib/world";
import { box, frameOf } from "../kit";
import { Line, Shape, Solid } from "../Kit";

// The quay's ground: a canal runs across the district in front of the
// first row of houses, between two stone kerbs, with a flat timber bridge
// over it in the gap between plots. The front row of merchants' houses
// faces the water, the way Amsterdam's canal houses do.
export const CANAL = { u: 0, v: 3.2, w: 10, d: 0.6 } as const;
// A timber footbridge wherever a street crosses the canal (data/roads.ts).
export const BRIDGE_W = 0.8;
const BRIDGES_U = (BRIDGES.quay ?? []).map(
  ({ col }) => col + (1 - BRIDGE_W) / 2,
);
const KERB = 0.14;

export function QuayGround({ district }: { readonly district: District }) {
  const frame = frameOf(districtGround(district), district.size);
  const water = box(frame, { ...CANAL, h: 0 }).top;
  const kerb = (v: number) =>
    box(frame, { u: CANAL.u, v, w: CANAL.w, d: KERB, h: 0.08 });
  const bridge = (u: number) =>
    box(frame, {
      u,
      v: CANAL.v - KERB,
      z: 0.08,
      w: BRIDGE_W,
      d: CANAL.d + KERB * 2,
      h: 0.06,
    });
  const rail = (u: number) => {
    const [a, , , d] = box(frame, {
      u,
      v: CANAL.v - KERB,
      z: 0.26,
      w: 0,
      d: CANAL.d + KERB * 2,
      h: 0,
    }).top;
    return `M ${a.x} ${a.y} L ${d.x} ${d.y}`;
  };
  const ripple = (u: number) => {
    const [a, b] = box(frame, {
      u,
      v: CANAL.v + CANAL.d / 2,
      w: 0.5,
      d: 0,
      h: 0,
    }).top;
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  };

  return (
    <g className="district-feature" data-feature="quay-canal">
      <Shape points={water} fill="quay-canal" className="quay-water" />
      <Solid faces={kerb(CANAL.v - KERB)} fill="quay-roof" />
      <Solid faces={kerb(CANAL.v + CANAL.d)} fill="quay-roof" />
      {BRIDGES_U.map((u) => (
        <Solid key={u} faces={bridge(u)} fill="quay-timber" />
      ))}
      <g className="detail">
        <Line d={ripple(1.4)} />
        <Line d={ripple(4.4)} />
        <Line d={ripple(7.4)} />
        {BRIDGES_U.flatMap((u) => [
          <Line key={`${u}a`} d={rail(u + 0.05)} />,
          <Line key={`${u}b`} d={rail(u + BRIDGE_W - 0.05)} />,
        ])}
      </g>
    </g>
  );
}
