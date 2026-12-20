import { pointsAttr } from "@/lib/iso";
import {
  box,
  hip,
  opening,
  project,
  type Block,
  type BoxFaces,
  type Frame,
  type Poly,
} from "../kit";
import { Shape, Solid } from "../KitShapes";

// Shared pieces of the castle town: white-plastered houses on a dark base
// under wide grey tile roofs, shop-door curtains, signboards and banners.

const BASE = 0.18;

export interface House {
  readonly base: BoxFaces;
  readonly walls: BoxFaces;
  readonly eave: BoxFaces;
  readonly roof: readonly Poly[];
}

// A house: a dark base, plastered walls and a hipped roof whose eaves
// stand `overhang` out from the walls all round.
export const house = (
  frame: Frame,
  block: Block,
  { rise, overhang = 0.12 }: { rise: number; overhang?: number },
): House => {
  const z = block.z ?? 0;
  const head = z + block.h;
  const eave: Block = {
    u: block.u - overhang,
    v: block.v - overhang,
    z: head - 0.06,
    w: block.w + overhang * 2,
    d: block.d + overhang * 2,
    h: 0.06,
  };
  return {
    base: box(frame, { ...block, h: Math.min(BASE, block.h) }),
    walls: box(frame, { ...block, z: z + BASE, h: block.h - BASE }),
    eave: box(frame, eave),
    roof: hip(frame, eave, rise),
  };
};

const SHADES = ["top", "top", "left", "right"] as const;

export function HouseParts({
  part,
  wall = "castle-plaster",
  base = "castle-timber",
  roof = "castle-roof",
}: {
  readonly part: House;
  readonly wall?: string;
  readonly base?: string;
  readonly roof?: string;
}) {
  return (
    <>
      <Solid faces={part.base} fill={base} />
      <Solid faces={part.walls} fill={wall} />
      <Solid faces={part.eave} fill={roof} />
      {part.roof.map((points, i) => (
        <Shape key={i} points={points} fill={roof} shade={SHADES[i]} />
      ))}
    </>
  );
}

// A doorway with a short cloth curtain (noren) hanging across its head.
export const doorway = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  at: number,
  width: number,
) => ({
  door: opening(frame, block, face, { at, width, bottom: 0, height: 0.55 }),
  curtain: opening(frame, block, face, {
    at: at - 0.03,
    width: width + 0.06,
    bottom: 0.36,
    height: 0.2,
  }),
});

export function Doorway({
  part,
  cloth = "castle-indigo",
  shade = "left",
}: {
  readonly part: ReturnType<typeof doorway>;
  readonly cloth?: string;
  readonly shade?: "left" | "right";
}) {
  return (
    <>
      <Shape d={part.door} fill="castle-timber" shade={shade} />
      <Shape d={part.curtain} fill={cloth} shade={shade} />
    </>
  );
}

// A tall banner (nobori) on a pole: the cloth hangs along u beside it.
export const banner = (
  frame: Frame,
  {
    u,
    v,
    h,
    length = 0.5,
  }: { u: number; v: number; h: number; length?: number },
) => {
  const at = (du: number, z: number) =>
    project(frame, { u: u + 0.04 + du, v: v + 0.02, z });
  return {
    pole: box(frame, { u, v, w: 0.04, d: 0.04, h }),
    cloth: [
      at(0, h - 0.06),
      at(0.18, h - 0.06),
      at(0.18, h - 0.06 - length),
      at(0, h - 0.06 - length),
    ],
  };
};

export function Banner({
  part,
  cloth,
}: {
  readonly part: ReturnType<typeof banner>;
  readonly cloth: string;
}) {
  return (
    <>
      <Solid faces={part.pole} fill="castle-timber" />
      <Shape points={part.cloth} fill={cloth} />
    </>
  );
}

export const Shadow = ({ points }: { readonly points: Poly }) => (
  <polygon className="building-shadow" points={pointsAttr(points)} />
);
