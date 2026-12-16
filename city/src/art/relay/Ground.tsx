import type { District } from "@/data/districts";
import { districtGround } from "@/lib/world";
import { box, frameOf } from "../kit";
import { Shape, Solid } from "../Kit";

// The bazaar's ground: a packed-earth caravan road runs across the town
// between the first and second rows, with a milestone at each plot, and
// the spare plot in the far corner is a four-part garden round a pool.
export const ROAD = { u: 0, v: 3.15, w: 10, d: 0.7 } as const;
export const GARDEN = { u: 7.2, v: 7.2, w: 1.6, d: 1.6 } as const;
const MILESTONES = [2.6, 5.6, 8.6] as const;

export function RelayGround({ district }: { readonly district: District }) {
  const frame = frameOf(districtGround(district), district.size);
  const inset = (by: number) => ({
    u: GARDEN.u + by,
    v: GARDEN.v + by,
    w: GARDEN.w - by * 2,
    d: GARDEN.d - by * 2,
  });
  const mid = GARDEN.u + GARDEN.w / 2;

  return (
    <g className="district-feature" data-feature="relay-road">
      <Shape
        points={box(frame, { ...ROAD, h: 0 }).top}
        fill="relay-road"
        className="relay-road"
      />
      <Solid faces={box(frame, { ...GARDEN, h: 0.08 })} fill="relay-adobe" />
      <Shape
        points={box(frame, { ...inset(0.14), z: 0.08, h: 0 }).top}
        fill="relay-water"
        className="relay-water"
      />
      <Shape
        points={
          box(frame, { ...inset(0.14), u: mid - 0.08, w: 0.16, z: 0.08, h: 0 })
            .top
        }
        fill="relay-adobe"
      />
      <Shape
        points={
          box(frame, { ...inset(0.14), v: mid - 0.08, d: 0.16, z: 0.08, h: 0 })
            .top
        }
        fill="relay-adobe"
      />
      <g className="detail">
        {MILESTONES.map((u) => (
          <Solid
            key={u}
            faces={box(frame, {
              u,
              v: ROAD.v + ROAD.d - 0.12,
              w: 0.1,
              d: 0.1,
              h: 0.2,
            })}
            fill="relay-clay"
          />
        ))}
      </g>
    </g>
  );
}
