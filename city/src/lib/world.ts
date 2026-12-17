import type { ConceptCardData } from "@devops/concepts";
import { BUILDING_SHAPES, type BuildingShape } from "@/data/buildings";
import { districts, type District } from "@/data/districts";
import {
  conceptFor,
  placements,
  worldTile,
  type Placement,
} from "@/data/placements";
import {
  depthKey,
  footprintCorners,
  toScreen,
  worldBounds,
  type Bounds,
  type Footprint,
  type ScreenPoint,
  type TilePoint,
} from "./iso";

// The whole ground the city stands on, in tiles. The empty band beyond the
// lower districts is room for districts added later.
export const WORLD_SIZE: Footprint = { cols: 46, rows: 30 };

// Headroom above the top corner for the tallest roof and its label.
const SKY = 140;

export interface WorldBuilding {
  readonly placement: Placement;
  readonly concept: ConceptCardData;
  readonly district: District;
  readonly shape: BuildingShape;
  // Ground diamond, clockwise from the top.
  readonly ground: readonly [
    ScreenPoint,
    ScreenPoint,
    ScreenPoint,
    ScreenPoint,
  ];
  // Centre of the ground diamond: where the camera aims to show it.
  readonly centre: ScreenPoint;
  readonly depth: number;
}

const groundCentre = (corners: WorldBuilding["ground"]): ScreenPoint => ({
  x: (corners[1].x + corners[3].x) / 2,
  y: (corners[0].y + corners[2].y) / 2,
});

// Painter's order: farthest first, so DOM order is also draw order.
export const worldBuildings: readonly WorldBuilding[] = placements
  .map((placement) => {
    const tile = worldTile(placement);
    const ground = footprintCorners(tile, placement.footprint);
    const district = districts.find(({ id }) => id === placement.district);

    if (!district) {
      throw new Error(`Unknown district: ${placement.district}`);
    }

    return {
      placement,
      concept: conceptFor(placement),
      district,
      shape: BUILDING_SHAPES[placement.building],
      ground,
      centre: groundCentre(ground),
      depth: depthKey(tile, placement.footprint),
    };
  })
  .sort((a, b) => a.depth - b.depth);

export const buildingById = (id: string): WorldBuilding | undefined =>
  worldBuildings.find(({ concept }) => concept.id === id);

export const worldGround = footprintCorners({ col: 0, row: 0 }, WORLD_SIZE);

export const districtGround = (district: District): WorldBuilding["ground"] =>
  footprintCorners(district.origin, district.size);

const groundBounds = worldBounds(worldGround);

export const WORLD_BOUNDS: Bounds = {
  ...groundBounds,
  minY: groundBounds.minY - SKY,
};

// Where a district's name sits: on the road just below its front corner,
// where no building of its own can stand in front of it.
export const districtLabelAt = (district: District): ScreenPoint => {
  const front = toScreen({
    col: district.origin.col + district.size.cols,
    row: district.origin.row + district.size.rows,
  });
  return { x: front.x, y: front.y + 30 };
};

// Where a one-tile walker goes in the painter's order. Summing a corner's
// coordinates is not enough beside a long building: a tile just past its
// right face has a smaller sum than the building's front corner but stands
// in front of that face. So the walker goes after every building it stands
// in front of along either axis and shares screen columns with, and before
// the rest.
export const walkerSlot = ({ col, row }: TilePoint): number => {
  const x = col - row;
  let slot = 0;
  worldBuildings.forEach(({ placement }, i) => {
    const tile = worldTile(placement);
    const { cols, rows } = placement.footprint;
    const left = tile.col - tile.row - rows;
    const right = tile.col + cols - tile.row;
    const overlaps = x + 1 > left && x - 1 < right;
    const inFront = col >= tile.col + cols || row >= tile.row + rows;
    if (overlaps && inFront) slot = i + 1;
  });
  return slot;
};
