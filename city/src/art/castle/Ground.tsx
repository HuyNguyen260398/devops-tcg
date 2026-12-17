import type { District } from "@/data/districts";
import { districtGround } from "@/lib/world";
import { box, cylinder, frameOf, ring } from "../kit";
import { Shape, Solid } from "../Kit";

// The castle town's ground: a moat runs along the district's two back
// edges inside a stone kerb, the outermost of its layered defences, and
// the spare plots at the front are a gravel square planted with pines.
export const MOAT_W = 0.45;
export const SQUARE = { u: 7.3, v: 10.3, w: 5.2, d: 2.2 } as const;
const KERB = 0.1;
const PINES = [
  { u: 8.2, v: 11.3 },
  { u: 10.0, v: 11.6 },
  { u: 11.6, v: 11.1 },
] as const;

export function CastleGround({ district }: { readonly district: District }) {
  const frame = frameOf(districtGround(district), district.size);
  const { cols, rows } = district.size;

  return (
    <g className="district-feature" data-feature="castle-moat">
      <Shape
        points={box(frame, { u: 0, v: 0, w: MOAT_W, d: rows, h: 0 }).top}
        fill="castle-water"
        className="castle-water"
      />
      <Shape
        points={
          box(frame, { u: MOAT_W, v: 0, w: cols - MOAT_W, d: MOAT_W, h: 0 }).top
        }
        fill="castle-water"
        className="castle-water"
      />
      <Solid
        faces={box(frame, {
          u: MOAT_W,
          v: MOAT_W,
          w: KERB,
          d: rows - MOAT_W,
          h: 0.12,
        })}
        fill="castle-stone"
      />
      <Solid
        faces={box(frame, {
          u: MOAT_W + KERB,
          v: MOAT_W,
          w: cols - MOAT_W - KERB,
          d: KERB,
          h: 0.12,
        })}
        fill="castle-stone"
      />
      <Shape
        points={box(frame, { ...SQUARE, h: 0 }).top}
        fill="castle-stone"
        className="castle-square"
      />
      <g className="detail">
        {PINES.map(({ u, v }) => {
          const trunk = cylinder(frame, { u, v, z: 0, r: 0.05, h: 0.35 });
          return (
            <g key={`${u},${v}`}>
              <Shape d={trunk.body} fill="castle-timber" shade="right" />
              <Shape
                d={ring(frame, { u, v, z: 0.38, r: 0.32 })}
                fill="castle-pine"
                shade="left"
              />
              <Shape
                d={ring(frame, { u, v, z: 0.52, r: 0.2 })}
                fill="castle-pine"
                shade="top"
              />
            </g>
          );
        })}
      </g>
    </g>
  );
}
