import { pointsAttr } from "@/lib/iso";
import {
  box,
  dome,
  opening,
  parapet,
  type Block,
  type BoxFaces,
  type Frame,
  type Poly,
} from "../kit";
import { Shape, Solid } from "../KitShapes";

// Shared pieces of the bazaar: flat-roofed adobe blocks behind a low
// parapet, iwans (tiled portals round a pointed-arch recess), domes and
// windcatchers.

export interface FlatBlock {
  readonly walls: BoxFaces;
  readonly rim: BoxFaces;
  readonly roof: Poly;
}

export const flatBlock = (frame: Frame, block: Block): FlatBlock => {
  const rim = parapet(frame, block, { height: 0.1, inset: 0.06 });
  return { walls: box(frame, block), rim, roof: rim.floor };
};

export function FlatBlockParts({
  part,
  fill = "relay-adobe",
}: {
  readonly part: FlatBlock;
  readonly fill?: string;
}) {
  return (
    <>
      <Solid faces={part.walls} fill={fill} />
      <Solid faces={part.rim} fill={fill} />
      <Shape points={part.roof} fill="relay-clay" shade="top" />
    </>
  );
}

// A portal on a visible face: a tile panel, the pointed-arch recess cut
// into it, and a door at the back of the recess.
export interface Iwan {
  readonly panel: string;
  readonly recess: string;
  readonly door: string;
}

export const iwan = (
  frame: Frame,
  block: Block,
  face: "left" | "right",
  { at, width, height }: { at: number; width: number; height: number },
): Iwan => {
  const rim = width * 0.14;
  return {
    panel: opening(frame, block, face, {
      at,
      width,
      bottom: 0,
      height: height + rim,
    }),
    recess: opening(
      frame,
      block,
      face,
      { at: at + rim, width: width - rim * 2, bottom: 0, height },
      { pointed: true },
    ),
    door: opening(frame, block, face, {
      at: at + width * 0.32,
      width: width * 0.36,
      bottom: 0,
      height: height * 0.5,
    }),
  };
};

export function IwanParts({
  part,
  tile = "relay-tile",
}: {
  readonly part: Iwan;
  readonly tile?: string;
}) {
  return (
    <>
      <Shape d={part.panel} fill={tile} />
      <Shape d={part.recess} fill="relay-clay" shade="left" />
      <Shape d={part.door} fill="relay-timber" shade="left" />
    </>
  );
}

// A low brick dome on a roof.
export const roofDome = (
  frame: Frame,
  at: { u: number; v: number; z: number },
  r: number,
  rise: number,
) => dome(frame, { ...at, r, rise, point: 0.6 });

// A windcatcher: a square tower above a roof, with a row of tall, narrow
// vents near its head on both visible faces and a flat cap.
export interface Windcatcher {
  readonly tower: BoxFaces;
  readonly cap: BoxFaces;
  readonly vents: readonly string[];
}

export const windcatcher = (
  frame: Frame,
  tower: Block,
  vents = 2,
): Windcatcher => {
  const head = (tower.z ?? 0) + tower.h;
  const slot = (span: number) =>
    Array.from({ length: vents }, (_, i) => ((i + 0.5) * span) / vents - 0.025);
  return {
    tower: box(frame, tower),
    cap: box(frame, {
      u: tower.u - 0.03,
      v: tower.v - 0.03,
      z: head,
      w: tower.w + 0.06,
      d: tower.d + 0.06,
      h: 0.06,
    }),
    vents: [
      ...slot(tower.w).map((at) =>
        opening(frame, tower, "left", {
          at,
          width: 0.05,
          bottom: tower.h - 0.34,
          height: 0.26,
        }),
      ),
      ...slot(tower.d).map((at) =>
        opening(frame, tower, "right", {
          at,
          width: 0.05,
          bottom: tower.h - 0.34,
          height: 0.26,
        }),
      ),
    ],
  };
};

export function WindcatcherParts({ part }: { readonly part: Windcatcher }) {
  return (
    <>
      <Solid faces={part.tower} fill="relay-adobe" />
      <Solid faces={part.cap} fill="relay-clay" />
      <g className="detail">
        {part.vents.map((d) => (
          <Shape key={d} d={d} fill="relay-clay" shade="left" />
        ))}
      </g>
    </>
  );
}

export const Shadow = ({ points }: { readonly points: Poly }) => (
  <polygon className="building-shadow" points={pointsAttr(points)} />
);
