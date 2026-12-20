import { memo } from "react";
import { BOARD_SIZE, type Prop } from "@/lib/props";
import { box, cylinder } from "../kit";
import { Shape, Solid } from "../KitShapes";
import { world } from "./frame";
import { PlantedTree, Tree } from "./Trees";

// One standing prop, drawn in world tiles.
export const PropArt = memo(function PropArt({ prop }: { prop: Prop }) {
  const { kind, at } = prop;
  const u = at.col;
  const v = at.row;

  if (kind === "tree") {
    return <Tree u={u} v={v} r={0.36} species={prop.species ?? "lollipop"} />;
  }
  if (kind === "square-tree") return <PlantedTree u={u} v={v} r={0.38} />;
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
