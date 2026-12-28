import { CITY_SIZE } from "@/data/cityGrid";
import { bodyOf, clearance, reachOf, type LookId } from "./fleet";
import type { TilePoint } from "./iso";
import { HIGHWAY_REACH, HIGHWAY_ROW, type Stretch } from "./outskirts";
import { CARS, CAR_SPEED, carAt, loopLength, type CarStance } from "./traffic";
import type { Facing } from "./walk";

// The cars that come and go on the highway: in from the north-west, through
// town as one of its streets, out to the south-east, and back the other
// way. Out in the desert they drive fast; near town they slow to the town's
// speed. Town cars keep their loops and never wait, so a highway car gives
// way: before each stretch where a loop crosses or shares its lane it
// stops at a hold line, and goes only when it can drive the whole stretch
// without coming near a town car. Deterministic: the state after a number
// of steps depends on nothing else, so every load drives the same.

export const DESERT_SPEED = 7;
// Tiles past the ring avenue over which a car slows from desert speed to
// town speed.
export const SLOW_DOWN = 14;
// Fixed step of the simulation, in seconds.
export const STEP = 1 / 30;
// The least space a highway car leaves between its body and a town car's.
export const GAP = 0.1;
// The least space a car leaves to the car ahead of it in its lane.
const FOLLOW = 0.68;

export interface Lane {
  readonly id: "in" | "out";
  readonly row: number;
  // +1 drives down the columns (in from the north-west), -1 up them.
  readonly dir: 1 | -1;
  readonly facing: Facing;
  // What drives it, in order.
  readonly fleet: readonly LookId[];
}

// Cars keep right: in, heading down the columns, on the south-west lane.
export const LANES: readonly Lane[] = [
  {
    id: "in",
    row: HIGHWAY_ROW + 1.5,
    dir: 1,
    facing: "se",
    fleet: ["truck", "teal-car", "camper", "pickup"],
  },
  {
    id: "out",
    row: HIGHWAY_ROW + 0.5,
    dir: -1,
    facing: "nw",
    fleet: ["amber-car", "truck", "red-car", "van"],
  },
];

// A whole trip, from one end of the highway to the other.
export const TRIP = CITY_SIZE.cols + HIGHWAY_REACH * 2;
export const colAt = (lane: Lane, s: number) =>
  lane.dir > 0 ? -HIGHWAY_REACH + s : CITY_SIZE.cols + HIGHWAY_REACH - s;

// The columns DevOps City stands on.
export const DEVOPS_SPAN: Stretch = { from: 0, to: CITY_SIZE.cols };

// Speed at a column: town speed inside a city and just outside it, rising to
// desert speed over SLOW_DOWN tiles.
export const speedAt = (
  col: number,
  towns: readonly Stretch[] = [DEVOPS_SPAN],
) => {
  const out = Math.min(
    ...towns.map(({ from, to }) => Math.max(0, from - col, col - to)),
  );
  const k = Math.min(1, Math.max(0, (out - 4) / SLOW_DOWN));
  return CAR_SPEED + (DESERT_SPEED - CAR_SPEED) * k;
};

export interface Zone {
  // Distance along the lane where it starts and ends.
  readonly from: number;
  readonly to: number;
}

// The stretches of a lane where a town car can come within GAP of the longest
// vehicle driving it, found by sampling every town car over one lap of its loop.
export const zonesOf = (lane: Lane): Zone[] => {
  const near = new Set<number>();
  const reaches = lane.fleet.map((look) =>
    reachOf({ look, facing: lane.facing }),
  );
  const mine = {
    col: Math.max(...reaches.map(({ col }) => col)),
    row: Math.max(...reaches.map(({ row }) => row)),
  };
  for (const car of CARS) {
    const lap = loopLength(car.loop) / CAR_SPEED;
    for (let t = 0; t < lap; t += 0.05) {
      const { at, facing } = carAt(car, t);
      const theirs = reachOf({ look: car.look, facing });
      if (Math.abs(at.row - lane.row) >= mine.row + theirs.row + GAP) continue;
      const reach = mine.col + theirs.col + GAP;
      for (
        let c = Math.floor(at.col - reach);
        c <= Math.ceil(at.col + reach);
        c++
      )
        near.add(c);
    }
  }
  const along = [...near]
    .map((c) =>
      lane.dir > 0 ? c + HIGHWAY_REACH : CITY_SIZE.cols + HIGHWAY_REACH - c,
    )
    .sort((a, b) => a - b);
  const zones: Zone[] = [];
  for (const s0 of along) {
    const a = s0 - 2;
    const b = s0 + 2;
    const last = zones[zones.length - 1];
    if (last && a <= last.to + 3)
      zones[zones.length - 1] = { from: last.from, to: b };
    else zones.push({ from: a, to: b });
  }
  return zones.sort((a, b) => a.from - b.from);
};

export const ZONES: Readonly<Record<Lane["id"], readonly Zone[]>> = {
  in: zonesOf(LANES[0]),
  out: zonesOf(LANES[1]),
};

export interface HighwayCar {
  readonly id: string;
  readonly lane: Lane;
  readonly look: LookId;
}

export const HIGHWAY_CARS: readonly HighwayCar[] = LANES.flatMap((lane) =>
  lane.fleet.map((look, i) => ({
    id: `highway-${lane.id}-${i}`,
    lane,
    look,
  })),
);

// Where each car starts, along its lane: spread out in the desert on the
// way in, so the first one reaches town within a few seconds.
const START: readonly number[] = HIGHWAY_CARS.map((car, i) => {
  const k = car.lane.fleet.length;
  const n = i % k;
  return HIGHWAY_REACH - 30 - n * (TRIP / k);
}).map((s) => ((s % TRIP) + TRIP) % TRIP);

export interface Highway {
  // Seconds since the town set off.
  time: number;
  // Each car's distance along its lane.
  readonly at: number[];
  // The zone each car has been let into, if any.
  readonly cleared: (Zone | null)[];
  // The cities it runs through, where cars slow down.
  towns: readonly Stretch[];
}

export const startHighway = (
  towns: readonly Stretch[] = [DEVOPS_SPAN],
): Highway => ({
  towns,
  time: 0,
  at: [...START],
  cleared: HIGHWAY_CARS.map(() => null),
});

const pointOn = (lane: Lane, s: number): TilePoint => ({
  col: colAt(lane, s),
  row: lane.row,
});

// Whether a car starting into `zone` now, at town speed, keeps clear of
// every town car until it is out of it.
const clearThrough = (
  { lane, look }: HighwayCar,
  zone: Zone,
  from: number,
  time: number,
) => {
  for (let s = from, t = time; s <= zone.to; s += CAR_SPEED * STEP, t += STEP) {
    const me = { at: pointOn(lane, s), facing: lane.facing, look };
    for (const car of CARS) {
      const other = { ...carAt(car, t), look: car.look };
      if (clearance(other, me) <= GAP + 0.05) return false;
    }
  }
  return true;
};

// The space between car `i` and the car ahead of it in its lane.
const aheadOf = (state: Highway, i: number) => {
  const { lane, look } = HIGHWAY_CARS[i];
  let best = Infinity;
  HIGHWAY_CARS.forEach((other, j) => {
    if (j === i || other.lane !== lane) return;
    const apart = (((state.at[j] - state.at[i]) % TRIP) + TRIP) % TRIP;
    const d = apart - (bodyOf(look).length + bodyOf(other.look).length) / 2;
    if (d < best) best = d;
  });
  return best;
};

// One fixed step of the simulation.
export const stepHighway = (state: Highway): void => {
  const time = state.time;
  HIGHWAY_CARS.forEach((car, i) => {
    const s = state.at[i];
    const zones = ZONES[car.lane.id];
    let next = s + speedAt(colAt(car.lane, s), state.towns) * STEP;
    // Keep behind the car ahead.
    next = Math.min(next, s + Math.max(0, aheadOf(state, i) - FOLLOW));
    const inside = state.cleared[i];
    if (inside && s > inside.to) state.cleared[i] = null;
    if (!state.cleared[i]) {
      const zone = zones.find((z) => s < z.from && next >= z.from);
      if (zone) {
        if (
          aheadOf(state, i) > zone.to - zone.from + FOLLOW * 3 &&
          clearThrough(car, zone, zone.from, time + (zone.from - s) / CAR_SPEED)
        ) {
          state.cleared[i] = zone;
        } else {
          next = zone.from - 0.001;
        }
      }
    }
    state.at[i] = next >= TRIP ? next - TRIP : next;
  });
  state.time = time + STEP;
};

// Run the simulation on to `seconds`.
export const advanceHighway = (state: Highway, seconds: number): void => {
  while (state.time + STEP <= seconds) stepHighway(state);
};

export const highwayStance = (state: Highway, i: number): CarStance => {
  const car = HIGHWAY_CARS[i];
  return { at: pointOn(car.lane, state.at[i]), facing: car.lane.facing };
};
