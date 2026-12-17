import type { District } from "@/data/districts";
import { districtGround } from "@/lib/world";
import { box, frameOf, ring } from "../kit";
import { Shape, Solid } from "../Kit";

// The medina's ground: the town wall runs along the district's two back
// edges, with square towers at intervals, so the whole quarter reads as
// one walled private town, the VPC. In the spare plots a tiled square
// holds a round fountain.
export const WALL_D = 0.25;
export const SQUARE = { u: 7.3, v: 7.2, w: 2.6, d: 2.1 } as const;
const WALL_H = 0.55;
const TOWERS_U = [3.6, 6.6, 9.6] as const;
const TOWERS_V = [3.6, 6.6] as const;

export function MedinaGround({ district }: { readonly district: District }) {
  const frame = frameOf(districtGround(district), district.size);
  const { cols, rows } = district.size;
  const tower = (u: number, v: number) =>
    box(frame, { u, v, w: 0.4, d: 0.4, h: WALL_H + 0.25 });
  const centre = {
    u: SQUARE.u + SQUARE.w / 2,
    v: SQUARE.v + SQUARE.d / 2,
  };

  return (
    <g className="district-feature" data-feature="medina-wall">
      <Solid
        faces={box(frame, { u: 0, v: 0, w: WALL_D, d: rows, h: WALL_H })}
        fill="medina-earth"
      />
      <Solid
        faces={box(frame, {
          u: WALL_D,
          v: 0,
          w: cols - WALL_D,
          d: WALL_D,
          h: WALL_H,
        })}
        fill="medina-earth"
      />
      {TOWERS_V.map((v) => (
        <Solid key={`v${v}`} faces={tower(0, v)} fill="medina-earth" />
      ))}
      {TOWERS_U.map((u) => (
        <Solid key={`u${u}`} faces={tower(u, 0)} fill="medina-earth" />
      ))}
      <Shape
        points={box(frame, { ...SQUARE, h: 0 }).top}
        fill="medina-lime"
        className="medina-square"
      />
      <Shape
        d={ring(frame, { ...centre, z: 0, r: 0.6 })}
        fill="medina-zellige"
      />
      <Shape
        d={ring(frame, { ...centre, z: 0, r: 0.45 })}
        fill="medina-water"
        className="medina-water"
      />
      <g className="detail">
        <Shape
          d={ring(frame, { ...centre, z: 0.15, r: 0.1 })}
          fill="medina-zellige"
        />
      </g>
    </g>
  );
}
