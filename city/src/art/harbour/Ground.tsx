import type { District } from "@/data/districts";
import { districtGround } from "@/lib/world";
import { box, frameOf } from "../kit";
import { Line, Shape, Solid } from "../Kit";

// The bay the harbour's boats lie in: the island's top-right corner, past
// the quay berth, is water, with a stone kerb along the quay and a deeper
// channel at the far edge. Ground is drawn once per district, under every
// building, as a handful of shapes.
export const BAY = { u: 7, v: 0, w: 3, d: 4 } as const;

export function HarbourGround({ district }: { readonly district: District }) {
  const frame = frameOf(districtGround(district), district.size);
  const water = box(frame, { ...BAY, h: 0 }).top;
  const channel = box(frame, { u: 9.2, v: 0, w: 0.8, d: BAY.d, h: 0 }).top;
  const kerb = box(frame, {
    u: BAY.u - 0.2,
    v: 0,
    w: 0.2,
    d: BAY.d + 0.2,
    h: 0.12,
  });
  const pier = box(frame, { u: BAY.u, v: BAY.d, w: BAY.w, d: 0.2, h: 0.12 });
  const ripple = (u: number, v: number) => {
    const a = box(frame, { u, v, w: 0.5, d: 0, h: 0 }).top;
    return `M ${a[0].x} ${a[0].y} L ${a[1].x} ${a[1].y}`;
  };

  return (
    <g className="district-feature" data-feature="harbour-bay">
      <Shape points={water} fill="harbour-sea" className="harbour-water" />
      <Shape
        points={channel}
        fill="harbour-sea-deep"
        className="harbour-water"
      />
      <Solid faces={kerb} fill="harbour-stone" />
      <Solid faces={pier} fill="harbour-stone" />
      <g className="detail">
        <Line d={ripple(7.6, 3.2)} />
        <Line d={ripple(8.4, 0.6)} />
      </g>
    </g>
  );
}
