import type { District } from "@/data/districts";
import { districtGround } from "@/lib/world";
import { box, frameOf } from "../kit";
import { Shape } from "../Kit";

// The village's ground: a stone-paved market square under the pop-up
// stall, and tea terraces in the empty plot beside the gate, as thin green
// rows on the slope.
export const SQUARE = { u: 3.4, v: 0.4, w: 3.2, d: 3.2 } as const;
const TERRACES = [4.2, 4.9, 5.6, 6.3] as const;

export function VillageGround({ district }: { readonly district: District }) {
  const frame = frameOf(districtGround(district), district.size);

  return (
    <g className="district-feature" data-feature="village-market">
      <Shape
        points={box(frame, { ...SQUARE, h: 0 }).top}
        fill="village-stone"
        className="village-square"
      />
      <g className="detail">
        {TERRACES.map((v) => (
          <Shape
            key={v}
            points={box(frame, { u: 3.8, v, w: 2.8, d: 0.32, h: 0 }).top}
            fill="village-tea"
            className="village-terrace"
          />
        ))}
      </g>
    </g>
  );
}
