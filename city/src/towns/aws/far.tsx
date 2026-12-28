import { memo } from "react";
import type { Camera, Viewport } from "@/lib/camera";
import { clearingFor } from "@/lib/clearing";
import { DEVOPS_SPAN } from "@/lib/highway";
import {
  footprintCorners,
  toTile,
  type Bounds,
  type Footprint,
  type TilePoint,
} from "@/lib/iso";
import { CITY_SIZE, type TileRect } from "@/data/cityGrid";
import { lent } from "@/towns/lent";
import type { Place, TownDrawing, TownId } from "@/towns/town";
import { INSET } from "./blocks";
import { plots } from "./layout";
import { AWS_GROUND } from "./place";
import { QUARTERS } from "./services";

// What the page needs of the second city before anybody goes there: how it
// looks from far away, where it is, and how to load the rest.

const { devops, devopsDrawing, DevopsGround, DesertBehind, DesertInFront } =
  lent;

export interface Block {
  readonly tile: TilePoint;
  readonly footprint: Footprint;
  // In tiles.
  readonly height: number;
  // A CSS colour.
  readonly colour: string;
}

// Roofs narrow towards the top, so a plain block as high as one looks too big.
const BLOCK_SHARE = 0.7;
const TILE = 32; // map pixels to a tile of height
const heightOf = (top: number) => Math.max(0.4, (top / TILE + 1) * BLOCK_SHARE);

export const devopsBlocks: readonly Block[] = devops.buildings.map(
  ({ tile, footprint, top, group: { colour } }) => ({
    tile,
    footprint,
    height: heightOf(top),
    colour,
  }),
);
export const awsBlocks: readonly Block[] = plots.map(
  ({ tile, footprint, shape, quarter }) => ({
    tile,
    footprint,
    height: heightOf(devops.buildings[shape].top),
    colour: QUARTERS[quarter].colour,
  }),
);

export const awsBounds = lent.boundsOf(AWS_GROUND);
export const clearing = clearingFor(AWS_GROUND);
// As far as the map can be panned: both cities.
export const reach: Bounds = {
  minX: Math.min(devops.bounds.minX, awsBounds.minX),
  minY: Math.min(devops.bounds.minY, awsBounds.minY),
  maxX: Math.max(devops.bounds.maxX, awsBounds.maxX),
  maxY: Math.max(devops.bounds.maxY, awsBounds.maxY),
};
const stretches = [
  DEVOPS_SPAN,
  { from: AWS_GROUND.col, to: AWS_GROUND.col + AWS_GROUND.cols },
];

const line = (points: readonly { x: number; y: number }[]) =>
  `M${points.map(({ x, y }) => `${x} ${Math.round(y)}`).join("L")}Z`;

export const Skyline = memo(function Skyline({
  blocks,
}: {
  readonly blocks: readonly Block[];
}) {
  const sides = { top: "", left: "", right: "" };
  for (const { tile, footprint, height } of blocks) {
    const [a, b, c, d] = footprintCorners(
      { col: tile.col + INSET, row: tile.row + INSET },
      { cols: footprint.cols - INSET * 2, rows: footprint.rows - INSET * 2 },
    );
    const up = ({ x, y }: typeof a) => ({ x, y: y - height * TILE });
    sides.top += line([up(a), up(b), up(c), up(d)]);
    sides.left += line([up(d), up(c), c, d]);
    sides.right += line([up(c), up(b), b, c]);
  }
  return (
    <g className="skyline" aria-hidden="true" pointerEvents="none">
      <path fill="var(--sidewalk)" d={sides.top} />
      <path fill="var(--shadow)" d={sides.left} />
      <path fill="var(--road)" d={sides.right} />
    </g>
  );
});

// DevOps City, when the second one stands across the desert.
export const home: Place = {
  town: devops,
  drawing: {
    ...devopsDrawing,
    stretches,
    Ground: ({ moving }) => (
      <>
        <DesertBehind moving={moving} clearing={clearing} />
        <DevopsGround />
      </>
    ),
    Front: ({ moving }) => (
      <>
        <DesertInFront moving={moving} clearing={clearing} part="before" />
        <Skyline blocks={awsBlocks} />
        <DesertInFront moving={moving} clearing={clearing} part="after" />
      </>
    ),
  },
};
// The second city, with the first one across the desert behind it.
const acrossFrom = ({
  Ground,
  ...drawing
}: ReturnType<typeof import("./drawing").awsDrawing>): TownDrawing => ({
  ...drawing,
  stretches,
  Ground: ({ moving }) => (
    <>
      <DesertBehind moving={moving} clearing={clearing} />
      <Skyline blocks={devopsBlocks} />
      <DesertInFront moving={moving} clearing={clearing} part="before" />
      <Ground />
    </>
  ),
  Front: ({ moving }) => (
    <DesertInFront moving={moving} clearing={clearing} part="after" />
  ),
});

// The ground in the middle of the map.
export const middleOf = (
  { x, y, zoom }: Camera,
  { width, height }: Viewport,
): TilePoint =>
  toTile({ x: (width / 2 - x) / zoom, y: (height / 2 - y) / zoom });

const DEVOPS_GROUND: TileRect = { col: 0, row: 0, ...CITY_SIZE };
const distance = (at: TilePoint, { col, row, cols, rows }: TileRect) =>
  Math.hypot(
    Math.max(0, col - at.col, at.col - col - cols),
    Math.max(0, row - at.row, at.row - row - rows),
  );
// How much nearer the other city has to be, in tiles, so that a visitor
// halfway between them does not flip back and forth.
const CLEARLY = 4;

// The city the middle of the map is at.
export const frontOf = (middle: TilePoint, now: TownId): TownId => {
  const nearer = distance(middle, AWS_GROUND) - distance(middle, DEVOPS_GROUND);
  if (now === "devops") return nearer < -CLEARLY ? "aws" : "devops";
  return nearer > CLEARLY ? "devops" : "aws";
};

export const loadAws = async (): Promise<Place> => {
  const [{ aws }, { awsDrawing }, boxes] = await Promise.all([
    import(/* webpackChunkName: "town-aws" */ "./town"),
    import(/* webpackChunkName: "town-aws" */ "./drawing"),
    fetch("/towns/aws/boxes.json").then((response) => {
      if (!response.ok) {
        throw new Error(`the new city's pictures answered ${response.status}`);
      }
      return response.json();
    }),
  ]);
  return { town: aws, drawing: acrossFrom(awsDrawing(boxes)) };
};
