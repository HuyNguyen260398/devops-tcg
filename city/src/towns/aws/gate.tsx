import { clearingFor } from "@/lib/clearing";
import { footprintCorners, type Footprint, type TilePoint } from "@/lib/iso";
import { worldBuildings } from "@/lib/world";
import { CITY_SIZE, type TileRect } from "@/data/cityGrid";
import {
  boundsOf,
  type Town,
  type TownDrawing,
  type TownId,
} from "@/towns/town";
import { plots } from "./layout";
import { AWS_GROUND } from "./place";
import { QUARTERS } from "./services";

// What the page needs of the second city before anybody goes there: how it
// looks from far away, where it is, and how to load the rest. It is a chunk of
// its own ("town-aws-gate"), so a visitor without the second city gets none
// of it.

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

export const devopsBlocks: readonly Block[] = worldBuildings.map(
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
    height: heightOf(worldBuildings[shape].top),
    colour: QUARTERS[quarter].colour,
  }),
);

export const awsBounds = boundsOf(AWS_GROUND);
export const clearing = clearingFor(AWS_GROUND);

// How far a block stands in from its plot's edges, in tiles.
const INSET = 0.25;

const line = (points: readonly { x: number; y: number }[]) =>
  `M${points.map(({ x, y }) => `${x} ${Math.round(y)}`).join("L")}Z`;

export function Skyline({ blocks }: { readonly blocks: readonly Block[] }) {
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
    <g aria-hidden="true" pointerEvents="none">
      <path fill="var(--sidewalk)" d={sides.top} />
      <path fill="var(--shadow)" d={sides.left} />
      <path fill="var(--road)" d={sides.right} />
    </g>
  );
}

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

export const loadAws = async (): Promise<{
  town: Town;
  drawing: TownDrawing;
}> => {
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
  return { town: aws, drawing: awsDrawing(boxes) };
};
