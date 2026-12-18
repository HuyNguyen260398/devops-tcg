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
  // A street lamp: a slim post and a lantern with a lit top.
  if (kind === "lamp") {
    return (
      <g className="detail">
        <Shape
          d={cylinder(world, { u, v, z: 0, r: 0.03, h: 0.95 }).body}
          fill="lamp-post"
          shade="right"
        />
        <Solid
          faces={box(world, {
            u: u - 0.08,
            v: v - 0.08,
            z: 0.95,
            w: 0.16,
            d: 0.16,
            h: 0.12,
          })}
          fill="lamp-post"
          top="lamp-glow"
        />
      </g>
    );
  }
  // A parked car, long along its road: a body and a glazed cabin.
  if (kind === "car") {
    const along = prop.axis === "row";
    const [w, d] = along ? [0.44, 0.86] : [0.86, 0.44];
    const [cw, cd] = along ? [0.38, 0.44] : [0.44, 0.38];
    return (
      <g className="detail">
        <Solid
          faces={box(world, {
            u: u - w / 2,
            v: v - d / 2,
            z: 0.05,
            w,
            d,
            h: 0.24,
          })}
          fill={`car-${prop.tone ?? 0}`}
        />
        <Solid
          faces={box(world, {
            u: u - cw / 2,
            v: v - cd / 2,
            z: 0.29,
            w: cw,
            d: cd,
            h: 0.18,
          })}
          fill="car-glass"
          top={`car-${prop.tone ?? 0}`}
        />
      </g>
    );
  }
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
