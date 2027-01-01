"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LookId } from "@/lib/fleet";
import { toScreen, type TilePoint } from "@/lib/iso";
import {
  DEVOPS_SPAN,
  HIGHWAY_CARS,
  advanceHighway,
  highwayStance,
  startHighway,
} from "@/lib/highway";
import {
  CARS,
  carAt,
  carTile,
  inCloudCity,
  type CarStance,
} from "@/lib/traffic";
import type { Stretch } from "@/lib/outskirts";
import type { Facing } from "@/lib/walk";
import { VEHICLE_ORIGIN } from "@/art/town/Vehicle";

export interface CarState {
  // The tile the car's centre is on, for its place in the painter's order.
  readonly tile: TilePoint;
  readonly facing: Facing;
}

export interface Traffic {
  readonly cars: readonly CarState[];
  // Hand car `i`'s <g> its ref: its transform is written on every frame,
  // so React renders only when a car turns or reaches a new tile.
  readonly refFor: (i: number) => (element: SVGGElement | null) => void;
}

export interface TrafficClock extends Traffic {
  // How long the cars have been driving, so another drawing of them can go
  // on from the same moment.
  readonly seconds: () => number;
}

const ORIGIN = toScreen(VEHICLE_ORIGIN);
export const transformFor = ({ at }: CarStance): string => {
  const { x, y } = toScreen(at);
  return `translate(${x - ORIGIN.x} ${y - ORIGIN.y})`;
};

const stateOf = (stance: CarStance): CarState => ({
  tile: carTile(stance),
  facing: stance.facing,
});

const same = (a: CarState, b: CarState) =>
  a.facing === b.facing &&
  a.tile.col === b.tile.col &&
  a.tile.row === b.tile.row;

// Every car on the map: the towns', then the highway's.
export const VEHICLES: readonly { id: string; look: LookId }[] = [
  ...CARS,
  ...HIGHWAY_CARS,
];

const stancesAt = (
  seconds: number,
  highway: ReturnType<typeof startHighway>,
): CarStance[] => {
  advanceHighway(highway, seconds);
  return [
    ...CARS.map((car) => carAt(car, seconds)),
    ...HIGHWAY_CARS.map((_, i) => highwayStance(highway, i)),
  ];
};

const START = stancesAt(0, startHighway());

// The page may have been asleep: the cars wait for it rather than catch up.
export const LONGEST_STEP = 0.1;

const ONE_TOWN: readonly Stretch[] = [DEVOPS_SPAN];

// Drives every car round its loop, one requestAnimationFrame loop for all
// of them. Stopped (under reduced motion), they wait where they start.
export function useTraffic(
  moving: boolean,
  // The cities the highway runs through.
  towns: readonly Stretch[] = ONE_TOWN,
  // Whether Cloud City's own cars are drawn.
  cloudCity = false,
): TrafficClock {
  const [cars, setCars] = useState<readonly CarState[]>(() =>
    START.map(stateOf),
  );
  const elements = useRef<(SVGGElement | null)[]>([]);
  const stances = useRef<CarStance[]>([...START]);
  const states = useRef<readonly CarState[]>(cars);
  const clock = useRef(0);
  const highway = useRef<ReturnType<typeof startHighway> | null>(null);

  // One stable ref callback per car, so a render never detaches one.
  const refs = useMemo(
    () =>
      VEHICLES.map((_, i) => (element: SVGGElement | null) => {
        elements.current[i] = element;
        element?.setAttribute("transform", transformFor(stances.current[i]));
      }),
    [],
  );
  const refFor = useCallback((i: number) => refs[i], [refs]);

  useEffect(() => {
    if (!moving) return;
    let frame = 0;
    let last = -1;
    let live = true;
    const road = (highway.current ??= startHighway());
    road.towns = towns;
    const tick = (now: number) => {
      if (!live) return;
      if (last >= 0)
        clock.current += Math.min((now - last) / 1000, LONGEST_STEP);
      last = now;
      let changed = false;
      const all = stancesAt(clock.current, road);
      const next = all.map((stance, i) => {
        stances.current[i] = stance;
        elements.current[i]?.setAttribute("transform", transformFor(stance));
        const state = stateOf(stance);
        // Nobody sees a car that is not drawn reach a new tile.
        if (
          (!cloudCity && inCloudCity(VEHICLES[i])) ||
          same(state, states.current[i])
        )
          return states.current[i];
        changed = true;
        return state;
      });
      if (changed) {
        states.current = next;
        setCars(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [moving, towns, cloudCity]);

  const seconds = useCallback(() => clock.current, []);

  return { cars, refFor, seconds };
}
