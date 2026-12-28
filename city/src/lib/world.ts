import type { ConceptCardData } from "@devops/concepts";
import { artFor } from "@/art/registry";
import { CITY_SIZE } from "@/data/cityGrid";
import { BUILDING_SHAPES, type BuildingShape } from "@/data/buildings";
import { districts, type District } from "@/data/districts";
import {
  conceptFor,
  placements,
  worldTile,
  type Placement,
} from "@/data/placements";
import {
  boundsOf,
  buildingAmong,
  slotAmong,
  type TownBuilding,
} from "@/towns/town";
import {
  depthKey,
  footprintCorners,
  type Bounds,
  type Footprint,
  type ScreenPoint,
  type TilePoint,
} from "./iso";

// The whole ground the city stands on, in tiles.
export const WORLD_SIZE: Footprint = CITY_SIZE;

export interface WorldBuilding extends TownBuilding {
  readonly placement: Placement;
  readonly concept: ConceptCardData;
  readonly district: District;
  readonly shape: BuildingShape;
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

    const concept = conceptFor(placement);
    const building = {
      id: concept.id,
      title: concept.title,
      group: {
        id: district.id,
        title: district.title,
        colour: `var(--${district.colorToken})`,
      },
      tile,
      footprint: placement.footprint,
      placement,
      concept,
      district,
      shape: BUILDING_SHAPES[placement.building],
      ground,
      centre: groundCentre(ground),
      depth: depthKey(tile, placement.footprint),
      top: 0,
    };
    return { ...building, top: artFor(concept.id).top(building) };
  })
  .sort((a, b) => a.depth - b.depth);

export const buildingById = (id: string): WorldBuilding | undefined =>
  worldBuildings.find(({ concept }) => concept.id === id);

// The building whose plot a tile is part of, whatever is drawn over it.
export const buildingOn = buildingAmong(worldBuildings);

export const worldGround = footprintCorners({ col: 0, row: 0 }, WORLD_SIZE);

export const WORLD_BOUNDS: Bounds = boundsOf({ col: 0, row: 0, ...WORLD_SIZE });

export const slotFor = slotAmong(worldBuildings);

export const walkerSlot = (tile: TilePoint): number => slotFor(tile);
