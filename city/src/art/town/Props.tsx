import { memo } from "react";
import { footprintCorners } from "@/lib/iso";
import { BOARD_SIZE, type Prop } from "@/lib/props";
import { WORLD_SIZE } from "@/lib/world";
import { box, cylinder, frameOf, ring } from "../kit";
import { Shape, Solid } from "../Kit";

const world = frameOf(
  footprintCorners({ col: 0, row: 0 }, WORLD_SIZE),
  WORLD_SIZE,
);

// A round-crowned tree: a trunk and two tiers of leaves.
function Tree({ u, v, r }: { u: number; v: number; r: number }) {
  return (
    <g className="detail">
      <Shape
        d={cylinder(world, { u, v, z: 0, r: 0.06, h: 0.4 }).body}
        fill="timber"
        shade="right"
      />
      <Shape d={ring(world, { u, v, z: 0.45, r })} fill="leaf" shade="left" />
      <Shape
        d={ring(world, { u, v, z: 0.62, r: r * (2 / 3) })}
        fill="leaf"
        shade="top"
      />
    </g>
  );
}

// One standing prop, drawn in world tiles.
export const PropArt = memo(function PropArt({ prop }: { prop: Prop }) {
  const { kind, at } = prop;
  const u = at.col;
  const v = at.row;

  if (kind === "tree") return <Tree u={u} v={v} r={0.36} />;
  if (kind === "square-tree") return <Tree u={u} v={v} r={0.42} />;
  if (kind === "bench") {
    return (
      <g className="detail">
        <Solid
          faces={box(world, { u, v, w: 0.9, d: 0.3, h: 0.22 })}
          fill="timber"
        />
      </g>
    );
  }
  return (
    <g className="notice-board">
      <Solid
        faces={box(world, {
          u: u + 0.1,
          v: v + 0.04,
          w: 0.12,
          d: 0.12,
          h: 0.9,
        })}
        fill="timber"
      />
      <Solid
        faces={box(world, {
          u: u + 0.9,
          v: v + 0.04,
          w: 0.12,
          d: 0.12,
          h: 0.9,
        })}
        fill="timber"
      />
      <Solid
        faces={box(world, {
          u,
          v,
          z: 0.45,
          w: BOARD_SIZE.w,
          d: BOARD_SIZE.d,
          h: 0.6,
        })}
        fill="timber"
        top="timber"
      />
    </g>
  );
});
