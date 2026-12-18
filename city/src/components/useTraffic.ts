"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toScreen, type TilePoint } from "@/lib/iso";
import { CARS, carAt, carTile, type CarStance } from "@/lib/traffic";
import type { Facing } from "@/lib/walk";
import { CAR_ORIGIN } from "@/art/town/Car";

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

const ORIGIN = toScreen(CAR_ORIGIN);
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

const START = CARS.map((car) => carAt(car, 0));

// Drives every car round its loop, one requestAnimationFrame loop for all
// of them. Stopped (under reduced motion), they wait where they start.
export function useTraffic(moving: boolean): Traffic {
  const [cars, setCars] = useState<readonly CarState[]>(() =>
    START.map(stateOf),
  );
  const elements = useRef<(SVGGElement | null)[]>([]);
  const stances = useRef<CarStance[]>([...START]);
  const states = useRef<readonly CarState[]>(cars);

  // One stable ref callback per car, so a render never detaches one.
  const refs = useMemo(
    () =>
      CARS.map((_, i) => (element: SVGGElement | null) => {
        elements.current[i] = element;
        element?.setAttribute("transform", transformFor(stances.current[i]));
      }),
    [],
  );
  const refFor = useCallback((i: number) => refs[i], [refs]);

  useEffect(() => {
    if (!moving) return;
    let frame = 0;
    let startedAt = -1;
    let live = true;
    const tick = (now: number) => {
      if (!live) return;
      if (startedAt < 0) startedAt = now;
      const seconds = (now - startedAt) / 1000;
      let changed = false;
      const next = CARS.map((car, i) => {
        const stance = carAt(car, seconds);
        stances.current[i] = stance;
        elements.current[i]?.setAttribute("transform", transformFor(stance));
        const state = stateOf(stance);
        if (same(state, states.current[i])) return states.current[i];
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
  }, [moving]);

  return { cars, refFor };
}
