import type { ComponentType } from "react";
import type { TileRect } from "@/data/cityGrid";
import {
  footprintCorners,
  worldBounds,
  type Bounds,
  type Footprint,
  type ScreenPoint,
  type TilePoint,
} from "@/lib/iso";
import type { Stretch } from "@/lib/outskirts";
import type { RoadNetwork } from "@/lib/roads";

// What the map, the camera, the robot and the cards need to know of a city.
// Every tile and point is in world coordinates, so two cities stand on one
// map without either knowing of the other.

export type TownId = "devops" | "aws";

type Corners = readonly [ScreenPoint, ScreenPoint, ScreenPoint, ScreenPoint];

export interface TownBuilding {
  // Unique across the whole map.
  readonly id: string;
  readonly title: string;
  // Its district or quarter. The colour is a CSS colour.
  readonly group: {
    readonly id: string;
    readonly title: string;
    readonly colour: string;
  };
  readonly tile: TilePoint;
  readonly footprint: Footprint;
  // Ground diamond, clockwise from the top.
  readonly ground: Corners;
  // Centre of the ground diamond: where the camera aims to show it.
  readonly centre: ScreenPoint;
  readonly depth: number;
  // How far its drawing rises above the plot's highest corner, in world
  // pixels.
  readonly top: number;
}

export interface Town {
  readonly id: TownId;
  readonly name: string;
  // Beside its name, what it is.
  readonly tagline?: string;
  readonly ground: TileRect;
  readonly bounds: Bounds;
  // Where the robot starts.
  readonly spawn: TilePoint;
  readonly roads: RoadNetwork;
  // In painter's order.
  readonly buildings: readonly TownBuilding[];
  byId(id: string): TownBuilding | undefined;
  // The building whose plot a tile is part of, whatever is drawn over it.
  on(tile: TilePoint): TownBuilding | undefined;
  // The place in the painter's order of something standing on a tile.
  slotFor(tile: TilePoint, size?: Footprint): number;
  // The neighbours on its group's tour, which goes round.
  around(id: string): {
    readonly previous: TownBuilding;
    readonly next: TownBuilding;
  };
}

// Something that stands among the buildings, just before building `slot`.
export interface Standing {
  readonly slot: number;
  readonly depth: number;
  readonly node: JSX.Element;
}

export interface ShellProps {
  readonly building: TownBuilding;
  readonly selected: boolean;
  readonly onSelect: (id: string) => void;
  // The shape of the building where the 3D city draws it (scene/outlines.ts).
  // It takes the taps, and the drawing stays out.
  readonly outline?: string;
}

// How a city is drawn without 3D.
export interface TownDrawing {
  // The desert behind it, and all that lies flat.
  readonly Ground: ComponentType<{ readonly moving: boolean }>;
  readonly Shell: ComponentType<ShellProps>;
  readonly props: ReadonlyMap<number, readonly Standing[]>;
  // What stands in front of all its buildings.
  readonly Front: ComponentType<{ readonly moving: boolean }>;
  // The cities the highway runs through, if not only this one.
  readonly stretches?: readonly Stretch[];
}

// A city and how it is drawn.
export interface Place {
  readonly town: Town;
  readonly drawing: TownDrawing;
}

type Placed = Pick<TownBuilding, "tile" | "footprint">;

// Headroom above the top corner for the tallest roof and its label.
const SKY = 140;

export const boundsOf = (ground: TileRect): Bounds => {
  const bounds = worldBounds(footprintCorners(ground, ground));
  return { ...bounds, minY: bounds.minY - SKY };
};

export const buildingAmong =
  <B extends Placed>(buildings: readonly B[]) =>
  ({ col, row }: TilePoint): B | undefined =>
    buildings.find(
      ({ tile, footprint }) =>
        col >= tile.col &&
        col < tile.col + footprint.cols &&
        row >= tile.row &&
        row < tile.row + footprint.rows,
    );

// Where something standing on the ground beside the buildings (the robot, a
// tree, a bench) goes in the painter's order. Summing a corner's coordinates
// is not enough beside a long building: a tile just past its right face has
// a smaller sum than the building's front corner but stands in front of that
// face. So it goes after every building it stands in front of along either
// axis and shares screen columns with, and before the rest.
export const slotAmong =
  (buildings: readonly Placed[]): Town["slotFor"] =>
  ({ col, row }, { cols: w, rows: d } = { cols: 1, rows: 1 }) => {
    const left = col - row - d;
    const right = col + w - row;
    let slot = 0;
    buildings.forEach(({ tile, footprint: { cols, rows } }, i) => {
      const overlaps =
        right > tile.col - tile.row - rows && left < tile.col + cols - tile.row;
      const inFront = col >= tile.col + cols || row >= tile.row + rows;
      if (overlaps && inFront) slot = i + 1;
    });
    return slot;
  };

export const townOf = ({
  tour,
  ...town
}: Pick<Town, "id" | "name" | "ground" | "spawn" | "roads" | "buildings"> & {
  // Every building's id, each group's in the order its tour goes.
  readonly tour: readonly string[];
}): Town => {
  const { buildings } = town;
  const known = new Map(buildings.map((building) => [building.id, building]));
  return {
    ...town,
    bounds: boundsOf(town.ground),
    byId: (id) => known.get(id),
    on: buildingAmong(buildings),
    slotFor: slotAmong(buildings),
    around(id) {
      const group = known.get(id)!.group.id;
      const round = tour.filter(
        (other) => known.get(other)!.group.id === group,
      );
      const at = round.indexOf(id);
      const stop = (n: number) =>
        known.get(round[(n + round.length) % round.length])!;
      return { previous: stop(at - 1), next: stop(at + 1) };
    },
  };
};
