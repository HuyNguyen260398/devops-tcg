import { TILE_H, TILE_W } from "@/lib/iso";
import type { TreeSpecies } from "@/lib/props";
import { ball, box, cylinder, dome, taper } from "../kit";
import { Shape, Solid } from "../KitShapes";
import { world } from "./frame";

export type { TreeSpecies };

interface TreeAt {
  readonly u: number;
  readonly v: number;
  // The crown's radius, in tiles.
  readonly r: number;
}

function Trunk({
  u,
  v,
  h,
  r = 0.06,
}: {
  u: number;
  v: number;
  h: number;
  r?: number;
}) {
  return (
    <Shape
      d={cylinder(world, { u, v, z: 0, r, h }).body}
      fill="timber"
      shade="right"
    />
  );
}

// Three stacked cones, narrowing to a point.
function Pine({ u, v, r }: TreeAt) {
  const tiers = [
    { z: 0.25, r: r * 0.95, h: 0.75 },
    { z: 0.7, r: r * 0.75, h: 0.65 },
    { z: 1.1, r: r * 0.52, h: 0.6 },
  ];
  return (
    <>
      <Trunk u={u} v={v} h={0.35} r={0.05} />
      {tiers.map((tier, i) => (
        <Shape
          key={i}
          d={taper(world, {
            u,
            v,
            z: tier.z,
            r: tier.r,
            h: tier.h,
            top: 0.001,
          })}
          fill="pine"
          shade={i === tiers.length - 1 ? "top" : "left"}
        />
      ))}
    </>
  );
}

// Five low puffs, the back ones first, so the crown reads as a cluster.
const PUFFS = [
  { du: -0.5, dv: -0.5, z: 0.65, shade: "right" },
  { du: 0.45, dv: -0.35, z: 0.55, shade: "right" },
  { du: -0.35, dv: 0.45, z: 0.55, shade: "left" },
  { du: 0.3, dv: 0.3, z: 0.4, shade: "left" },
  { du: 0, dv: 0, z: 0.95, shade: "top" },
] as const;

function Oak({ u, v, r }: TreeAt) {
  const puff = r * 0.62;
  return (
    <>
      <Trunk u={u} v={v} h={0.55} r={0.07} />
      {PUFFS.map((p, i) => (
        <Shape
          key={i}
          d={dome(world, {
            u: u + p.du * r,
            v: v + p.dv * r,
            z: p.z,
            r: puff,
            rise: puff * 1.7,
          })}
          fill="oak"
          shade={p.shade}
        />
      ))}
    </>
  );
}

// A round crown on a bare trunk, lit at its upper left.
function Lollipop({ u, v, r }: TreeAt) {
  const crown = r * 0.85;
  // The crown's screen radius, in tile heights, so it sits on the trunk.
  const lift = (crown * TILE_W) / Math.SQRT2 / TILE_H;
  const z = 0.5 + lift;
  return (
    <>
      <Trunk u={u} v={v} h={0.5 + lift * 0.6} />
      <Shape d={ball(world, { u, v, z, r: crown })} fill="leaf" shade="left" />
      <Shape
        d={ball(world, {
          u: u - crown * 0.3,
          v,
          z: z + crown * 0.45,
          r: crown * 0.3,
        })}
        fill="leaf-light"
      />
    </>
  );
}

const SPECIES = { pine: Pine, oak: Oak, lollipop: Lollipop } as const;

export function Tree({ species, ...at }: TreeAt & { species: TreeSpecies }) {
  const Drawn = SPECIES[species];
  return (
    <g className="detail city-tree">
      <Drawn {...at} />
    </g>
  );
}

// A Town Square tree: a lollipop in a low timber planter with a lawn top.
export function PlantedTree({ u, v, r }: TreeAt) {
  return (
    <g className="detail city-tree">
      <Solid
        faces={box(world, {
          u: u - 0.28,
          v: v - 0.28,
          w: 0.56,
          d: 0.56,
          h: 0.18,
        })}
        fill="timber"
        top="lawn"
      />
      <Lollipop u={u} v={v} r={r} />
    </g>
  );
}
