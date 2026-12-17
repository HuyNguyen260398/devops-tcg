import { footprintCorners } from "@/lib/iso";
import { LOTS, treesIn } from "@/lib/lots";
import { pavingPath } from "@/lib/roadShapes";
import { WORLD_SIZE } from "@/lib/world";
import { cylinder, frameOf, ring } from "../kit";
import { Shape } from "../Kit";

// Every block of ground the roads leave over is a small park: one lawn path
// for all of them, and a tree or three in each. Under the districts and
// buildings, over the roads' paving.
const world = frameOf(
  footprintCorners({ col: 0, row: 0 }, WORLD_SIZE),
  WORLD_SIZE,
);
const LAWN = pavingPath(LOTS.flat());
const TREES = LOTS.flatMap(treesIn);

export const PARK_ELEMENTS = 1 + TREES.length * 3;

export function Parks() {
  return (
    <g className="town-parks" aria-hidden="true">
      <path className="park-lawn" d={LAWN} />
      <g className="detail">
        {TREES.map(({ col, row }) => (
          <g key={`${col},${row}`}>
            <Shape
              d={
                cylinder(world, { u: col, v: row, z: 0, r: 0.06, h: 0.4 }).body
              }
              fill="timber"
              shade="right"
            />
            <Shape
              d={ring(world, { u: col, v: row, z: 0.45, r: 0.36 })}
              fill="leaf"
              shade="left"
            />
            <Shape
              d={ring(world, { u: col, v: row, z: 0.62, r: 0.24 })}
              fill="leaf"
              shade="top"
            />
          </g>
        ))}
      </g>
    </g>
  );
}
