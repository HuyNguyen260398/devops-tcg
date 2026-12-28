import type { TileRect } from "@/data/cityGrid";
import type { TilePoint } from "./iso";
import {
  LANDFORMS,
  POLES,
  SCRUB,
  type Landform,
  type Scrub,
} from "./outskirts";

// What of the desert makes way when a second city stands in it. The desert
// itself never changes: whoever draws it leaves these out.

export interface InTheWay {
  readonly landforms: ReadonlySet<Landform>;
  readonly scrub: ReadonlySet<Scrub>;
  readonly poles: ReadonlySet<TilePoint>;
}

export interface Clearing {
  readonly gone: ReadonlySet<Landform | Scrub | TilePoint>;
  // Whether a thing stands nearer the viewer than the second city.
  inFront(tile: TilePoint): boolean;
}

// How near each may stand, in tiles.
const LANDFORM_GAP = 3;
const SCRUB_GAP = 1;

export const inTheWayOf = ({ col, row, cols, rows }: TileRect): InTheWay => {
  const within = (gap: number) => (tile: TilePoint) =>
    tile.col > col - gap &&
    tile.col < col + cols + gap &&
    tile.row > row - gap &&
    tile.row < row + rows + gap;
  return {
    landforms: new Set(
      LANDFORMS.filter(({ base }) => base.some(within(LANDFORM_GAP))),
    ),
    scrub: new Set(SCRUB.filter(({ tile }) => within(SCRUB_GAP)(tile))),
    poles: new Set(POLES.filter(within(SCRUB_GAP))),
  };
};

export const clearingFor = (ground: TileRect): Clearing => {
  const { landforms, scrub, poles } = inTheWayOf(ground);
  return {
    gone: new Set([...landforms, ...scrub, ...poles]),
    inFront: ({ col, row }) =>
      col >= ground.col + ground.cols || row >= ground.row + ground.rows,
  };
};
