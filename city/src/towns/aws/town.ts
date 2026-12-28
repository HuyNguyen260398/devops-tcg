import {
  depthKey,
  footprintCorners,
  type Footprint,
  type TilePoint,
} from "@/lib/iso";
import { roadNetwork } from "@/lib/roads";
import { lent } from "@/towns/lent";
import type { Town, TownBuilding } from "@/towns/town";
import {
  PARK_KINDS,
  lamps,
  parks,
  parkTrees,
  plots,
  roadPlan,
  type ServicePlot,
} from "./layout";
import {
  AWS_GROUND,
  AWS_NAME,
  AWS_SPAWN,
  AWS_TAGLINE,
  CENTRAL_PARK,
} from "./place";
import { QUARTERS } from "./services";

// The second city: a building for every AWS service. Loaded on the way there.

export interface ServiceBuilding extends TownBuilding {
  readonly shape: number;
  readonly closed: boolean;
}

const services = QUARTERS.flatMap(({ services }) => services);

const buildingOf = (
  { id, tile, footprint, quarter, shape }: ServicePlot,
  i: number,
): ServiceBuilding => {
  const { id: group, title, colour } = QUARTERS[quarter];
  const ground = footprintCorners(tile, footprint);
  const [top, right, bottom, left] = ground;
  return {
    id,
    title: services[i].name,
    group: { id: group, title, colour },
    tile,
    footprint,
    ground,
    centre: { x: (left.x + right.x) / 2, y: (top.y + bottom.y) / 2 },
    depth: depthKey(tile, footprint),
    // The first city's building that it is stamped from (scripts/model/aws.ts).
    top: lent.devops.buildings[shape].top,
    shape,
    closed: services[i].closed,
  };
};

const buildings = plots.map(buildingOf).sort((a, b) => a.depth - b.depth);

// What stands on the ground beside the buildings.
export interface Thing {
  // Its picture's name.
  readonly name: string;
  readonly at: TilePoint;
  // The tiles it covers, for the painter's order.
  readonly tile: TilePoint;
  readonly size: Footprint;
}

const small = (name: string, at: TilePoint): Thing => ({
  name,
  at,
  tile: { col: Math.floor(at.col), row: Math.floor(at.row) },
  size: { cols: 1, rows: 1 },
});
const inPark = (col: number, row: number): TilePoint => ({
  col: CENTRAL_PARK.col + col,
  row: CENTRAL_PARK.row + row,
});
export const things: readonly Thing[] = [
  ...parks.map((at, i) => ({
    name: `park-${i % PARK_KINDS}`,
    at,
    tile: at,
    size: { cols: 2, rows: 2 },
  })),
  ...lamps.map((at) => small("lamp", at)),
  ...parkTrees.map(({ at, species }) => small(`tree-${species}`, at)),
  {
    name: "central-fountain",
    at: CENTRAL_PARK,
    tile: inPark(7, 1),
    size: { cols: 3, rows: 2 },
  },
  {
    name: "central-front",
    at: CENTRAL_PARK,
    tile: inPark(6, 3),
    size: { cols: 4, rows: 1 },
  },
];

// A place among the buildings alone could be before a tree or the fountain
// that something stands in front of, since each keeps its own. So whatever
// moves goes no earlier than the things behind it.
export const amongBuildings = lent.slotAmong(buildings);
const slots = things.map(({ tile, size }) => amongBuildings(tile, size));
const slotFor: Town["slotFor"] = (tile, size = { cols: 1, rows: 1 }) =>
  things.reduce(
    (slot, thing, i) =>
      slots[i] > slot &&
      lent.slotAmong([{ tile: thing.tile, footprint: thing.size }])(
        tile,
        size,
      ) > 0
        ? slots[i]
        : slot,
    amongBuildings(tile, size),
  );

export const aws: Town = {
  ...lent.townOf({
    id: "aws",
    name: AWS_NAME,
    ground: AWS_GROUND,
    spawn: AWS_SPAWN,
    roads: roadNetwork(roadPlan, plots),
    buildings,
    tour: plots.map(({ id }) => id),
  }),
  tagline: AWS_TAGLINE,
  slotFor,
};
