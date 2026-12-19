import { memo } from "react";
import { footprintCorners } from "@/lib/iso";
import { BOARD_SIZE, type Prop } from "@/lib/props";
import { WORLD_SIZE } from "@/lib/world";
import { box, cylinder, dome, frameOf, project, ring, taper } from "../kit";
import { TILE_H, TILE_W } from "@/lib/iso";
import { Shape, Solid } from "../Kit";

const world = frameOf(
  footprintCorners({ col: 0, row: 0 }, WORLD_SIZE),
  WORLD_SIZE,
);

// MOCKUP ONLY: tree variants picked by ?tree=a|b|c|d|e.
const STYLE =
  typeof window === "undefined"
    ? "a"
    : (new URLSearchParams(window.location.search).get("tree") ?? "a");

type TreeProps = { u: number; v: number; r: number };

function Trunk({ u, v, h, r = 0.06 }: { u: number; v: number; h: number; r?: number }) {
  return (
    <Shape
      d={cylinder(world, { u, v, z: 0, r, h }).body}
      fill="timber"
      shade="right"
    />
  );
}

// A: today's tree, two flat discs.
function Discs({ u, v, r }: TreeProps) {
  return (
    <g className="detail">
      <Trunk u={u} v={v} h={0.4} />
      <Shape d={ring(world, { u, v, z: 0.45, r })} fill="leaf" shade="left" />
      <Shape d={ring(world, { u, v, z: 0.62, r: r * (2 / 3) })} fill="leaf" shade="top" />
    </g>
  );
}

// B: a lollipop broadleaf, a round crown with a lit highlight.
const ball = (u: number, v: number, z: number, r: number, dx = 0, dy = 0) => {
  const c = project(world, { u, v, z });
  const R = (r * TILE_W) / Math.SQRT2;
  const x = c.x + dx * R;
  const y = c.y + dy * R;
  return `M ${x - R} ${y} A ${R} ${R} 0 1 0 ${x + R} ${y} A ${R} ${R} 0 1 0 ${x - R} ${y} Z`;
};
function Puff({ u, v, r, fill = "leaf" }: TreeProps & { fill?: string }) {
  const rz = (r * 0.85 * TILE_W) / Math.SQRT2 / TILE_H;
  const z = 0.5 + rz;
  return (
    <g className="detail">
      <Trunk u={u} v={v} h={0.5 + rz * 0.6} />
      <Shape d={ball(u, v, z, r * 0.85)} fill={fill} shade="left" />
      <Shape d={ball(u, v, z, r * 0.85 * 0.34, -0.42, -0.42)} fill={fill === "leaf" ? "leaf-light" : "blossom-light"} />
    </g>
  );
}

// C: a pine, three stacked cones.
function Pine({ u, v, r }: TreeProps) {
  const tiers = [
    { z: 0.25, r: r * 0.95, h: 0.75 },
    { z: 0.7, r: r * 0.75, h: 0.65 },
    { z: 1.1, r: r * 0.52, h: 0.6 },
  ];
  return (
    <g className="detail">
      <Trunk u={u} v={v} h={0.35} r={0.05} />
      {tiers.map((t, i) => (
        <Shape key={i} d={taper(world, { u, v, z: t.z, r: t.r, h: t.h, top: 0.001 })} fill="pine" shade={i === 2 ? "top" : "left"} />
      ))}
    </g>
  );
}

// D: a bushy oak, a cluster of small crowns.
function Oak({ u, v, r }: TreeProps) {
  const k = r * 0.62;
  const puffs = [
    { du: -0.5, dv: -0.5, z: 0.65, shade: "right" },
    { du: 0.45, dv: -0.35, z: 0.55, shade: "right" },
    { du: -0.35, dv: 0.45, z: 0.55, shade: "left" },
    { du: 0.3, dv: 0.3, z: 0.4, shade: "left" },
    { du: 0, dv: 0, z: 0.95, shade: "top" },
  ] as const;
  return (
    <g className="detail">
      <Trunk u={u} v={v} h={0.55} r={0.07} />
      {puffs.map((p, i) => (
        <Shape key={i} d={dome(world, { u: u + p.du * r, v: v + p.dv * r, z: p.z, r: k, rise: k * 1.7 })} fill="oak" shade={p.shade} />
      ))}
    </g>
  );
}

// Square tree in a timber planter (used by E).
function Planted({ u, v, r }: TreeProps) {
  return (
    <>
      <g className="detail">
        <Solid faces={box(world, { u: u - 0.28, v: v - 0.28, w: 0.56, d: 0.56, h: 0.18 })} fill="timber" top="lawn" />
      </g>
      <Puff u={u} v={v} r={r} />
    </>
  );
}

const pick = (u: number, v: number) => (Math.floor(u) * 31 + Math.floor(v) * 17) % 4;

function Tree({ u, v, r, square = false }: TreeProps & { square?: boolean }) {
  if (STYLE === "b") return <Puff u={u} v={v} r={r} />;
  if (STYLE === "c") return <Pine u={u} v={v} r={r} />;
  if (STYLE === "d") return <Oak u={u} v={v} r={r} />;
  if (STYLE === "e") {
    if (square) return <Planted u={u} v={v} r={r * 0.9} />;
    const n = pick(u, v);
    if (n === 0) return <Pine u={u} v={v} r={r} />;
    if (n === 1) return <Oak u={u} v={v} r={r} />;
    if (n === 2) return <Puff u={u} v={v} r={r * 0.9} fill="blossom" />;
    return <Puff u={u} v={v} r={r} />;
  }
  return <Discs u={u} v={v} r={r} />;
}

// One standing prop, drawn in world tiles.
export const PropArt = memo(function PropArt({ prop }: { prop: Prop }) {
  const { kind, at } = prop;
  const u = at.col;
  const v = at.row;

  if (kind === "tree") return <Tree u={u} v={v} r={0.36} />;
  if (kind === "square-tree") return <Tree u={u} v={v} r={0.42} square />;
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
