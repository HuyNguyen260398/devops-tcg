import { CITY_SIZE, RING } from "@/data/cityGrid";
import { TOWN_SQUARE } from "@/data/roads";
import type { LookId } from "./fleet";
import type { TilePoint } from "./iso";
import type { Facing } from "./walk";

// The cars that drive round town. Pure: where each car is at a time, and
// which way it faces. Cars keep to the right, so on every loop the inner
// lane runs clockwise and the outer lane anticlockwise. Every car on a lane
// drives at the same speed and evenly spaced, so no car ever catches up
// with another, and no two loops share a lane.

// Tiles a second: slower than the robot, so the town feels unhurried.
export const CAR_SPEED = 1.5;

export interface Loop {
  readonly id: string;
  // The corners of the lane's centre line, in driving order.
  readonly corners: readonly TilePoint[];
  // What drives it, in order.
  readonly fleet: readonly LookId[];
}

// A two-lane loop round a rectangle: the band before it starts two tiles
// before `left`, and so on. Inner lane clockwise, outer anticlockwise.
const twoLane = (
  id: string,
  // The first tile inside the loop on each side, and one past the last.
  {
    left,
    top,
    right,
    bottom,
  }: { left: number; top: number; right: number; bottom: number },
  fleet: { inner: readonly LookId[]; outer: readonly LookId[] },
): Loop[] => {
  // The corners of the lane centre so far out, clockwise from top.
  const lane = (out: number): TilePoint[] => [
    { col: left - out, row: top - out },
    { col: right + out, row: top - out },
    { col: right + out, row: bottom + out },
    { col: left - out, row: bottom + out },
  ];
  return [
    { id: `${id}-inner`, corners: lane(0.5), fleet: fleet.inner },
    { id: `${id}-outer`, corners: lane(1.5).reverse(), fleet: fleet.outer },
  ];
};

export const LOOPS: readonly Loop[] = [
  // The ring avenue round the whole town.
  ...twoLane(
    "ring",
    {
      left: RING,
      top: RING,
      right: CITY_SIZE.cols - RING,
      bottom: CITY_SIZE.rows - RING,
    },
    {
      inner: ["blue-car", "van", "fire-engine"],
      outer: ["taxi", "teal-car", "pickup"],
    },
  ),
  // The roads round the Town Square.
  ...twoLane(
    "square",
    {
      left: TOWN_SQUARE.col,
      top: TOWN_SQUARE.row,
      right: TOWN_SQUARE.col + TOWN_SQUARE.cols,
      bottom: TOWN_SQUARE.row + TOWN_SQUARE.rows,
    },
    { inner: ["bus", "red-car"], outer: ["amber-car", "taxi"] },
  ),
  // Cloud City's: two routes on either side of the highway, which they never
  // cross. traffic.test.ts holds them to its streets.
  ...twoLane(
    "cloud-nw",
    { left: 74, top: -6, right: 102, bottom: 4 },
    { inner: ["bus", "blue-car"], outer: ["taxi", "van"] },
  ),
  ...twoLane(
    "cloud-ne",
    { left: 110, top: -6, right: 138, bottom: 4 },
    { inner: ["van", "red-car"], outer: ["teal-car", "pickup"] },
  ),
  ...twoLane(
    "cloud-sw",
    { left: 74, top: 18, right: 102, bottom: 34 },
    { inner: ["bus", "amber-car"], outer: ["taxi", "blue-car"] },
  ),
  ...twoLane(
    "cloud-se",
    { left: 110, top: 18, right: 138, bottom: 34 },
    { inner: ["fire-engine", "teal-car"], outer: ["red-car", "van"] },
  ),
];

// Whether a loop or a car is Cloud City's, which shows only where that city
// itself stands: not among the grey blocks of its skyline.
export const inCloudCity = ({ id }: { readonly id: string }): boolean =>
  id.startsWith("cloud");

const legsOf = (loop: Loop) =>
  loop.corners.map((from, i) => {
    const to = loop.corners[(i + 1) % loop.corners.length];
    return {
      from,
      to,
      length: Math.abs(to.col - from.col) + Math.abs(to.row - from.row),
    };
  });

export const loopLength = (loop: Loop): number =>
  legsOf(loop).reduce((sum, leg) => sum + leg.length, 0);

const facingOf = (from: TilePoint, to: TilePoint): Facing => {
  if (to.col > from.col) return "se";
  if (to.col < from.col) return "nw";
  return to.row > from.row ? "sw" : "ne";
};

export interface Car {
  readonly id: string;
  readonly loop: Loop;
  // How far round the loop it starts, in tiles.
  readonly start: number;
  readonly look: LookId;
}

export const CARS: readonly Car[] = LOOPS.flatMap((loop, l) =>
  loop.fleet.map((look, i) => ({
    id: `${loop.id}-${i}`,
    loop,
    start: (loopLength(loop) * i) / loop.fleet.length + l * 3,
    look,
  })),
);

export interface CarStance {
  readonly at: TilePoint;
  readonly facing: Facing;
}

// Where a car is, `seconds` after it set off.
export const carAt = (car: Car, seconds: number): CarStance => {
  const legs = legsOf(car.loop);
  const total = loopLength(car.loop);
  let left = (((car.start + seconds * CAR_SPEED) % total) + total) % total;
  for (const leg of legs) {
    if (left < leg.length) {
      const f = left / leg.length;
      return {
        at: {
          col: leg.from.col + (leg.to.col - leg.from.col) * f,
          row: leg.from.row + (leg.to.row - leg.from.row) * f,
        },
        facing: facingOf(leg.from, leg.to),
      };
    }
    left -= leg.length;
  }
  // Unreachable: `left` is always less than the loop's length.
  const last = legs[legs.length - 1];
  return { at: last.to, facing: facingOf(last.from, last.to) };
};

// The tile a car's centre stands on, for the painter's order.
export const carTile = ({ at }: CarStance): TilePoint => ({
  col: Math.floor(at.col),
  row: Math.floor(at.row),
});
