"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toScreen, type TilePoint } from "@/lib/iso";
import { DEVOPS_ROADS, type RoadNetwork } from "@/lib/roads";
import {
  STEP,
  joinRoute,
  nearestTile,
  planWalk,
  sameTile,
  stanceAt,
  type Facing,
  type Walk,
} from "@/lib/walk";

export interface WalkerOptions {
  readonly start: TilePoint;
  // Under prefers-reduced-motion the robot arrives at once.
  readonly reducedMotion: boolean;
  // The roads it walks: those of the city it is in.
  readonly roads?: RoadNetwork;
  readonly onArrive?: (tile: TilePoint) => void;
}

export interface RobotStance {
  readonly at: TilePoint;
  readonly facing: Facing;
  readonly walking: boolean;
}

export interface Walker {
  // Hand this to the robot's <g>: its transform is written here every
  // frame, so React does not render while it walks.
  readonly ref: (element: SVGGElement | null) => void;
  // The road tile the robot is nearest. It changes once per tile, which is
  // when the robot may need a new place in the painter's order.
  readonly tile: TilePoint;
  readonly facing: Facing;
  readonly walking: boolean;
  // Walks to a road tile by the shortest road route. False if no road
  // reaches it.
  readonly walkTo: (destination: TilePoint) => boolean;
  // Where it stands right now, between renders, for whoever draws it.
  readonly stance: () => RobotStance;
  // One tile in a facing, if the road goes that way.
  readonly step: (facing: Facing) => boolean;
  // Puts it down on a tile at once, as when it changes cities.
  readonly moveTo: (tile: TilePoint) => void;
}

const transformFor = (at: TilePoint) => {
  const { x, y } = toScreen(at);
  return `translate(${x} ${y})`;
};

export function useWalker({
  start,
  reducedMotion,
  roads = DEVOPS_ROADS,
  onArrive,
}: WalkerOptions): Walker {
  const [tile, setTile] = useState(start);
  const [facing, setFacing] = useState<Facing>("sw");
  const [walking, setWalking] = useState(false);

  const element = useRef<SVGGElement | null>(null);
  const at = useRef<TilePoint>(start);
  const facingNow = useRef<Facing>("sw");
  const tileNow = useRef<TilePoint>(start);
  const walk = useRef<Walk | null>(null);
  const frame = useRef<number | null>(null);
  const arrive = useRef(onArrive);
  arrive.current = onArrive;

  const place = useCallback((point: TilePoint, nextFacing: Facing) => {
    at.current = point;
    element.current?.setAttribute("transform", transformFor(point));

    const nearest = nearestTile(point);
    if (!sameTile(nearest, tileNow.current)) {
      tileNow.current = nearest;
      setTile(nearest);
    }
    if (nextFacing !== facingNow.current) {
      facingNow.current = nextFacing;
      setFacing(nextFacing);
    }
  }, []);

  const ref = useCallback((node: SVGGElement | null) => {
    element.current = node;
    node?.setAttribute("transform", transformFor(at.current));
  }, []);

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const tick = useCallback(
    (now: number) => {
      let current = walk.current;
      if (!current) return;
      // The walk's clock starts on its first frame, so it runs on the
      // frames' own timestamps.
      if (current.startedAt < 0) {
        current = { ...current, startedAt: now };
        walk.current = current;
      }

      const stance = stanceAt(current, now, facingNow.current);
      place(stance.at, stance.facing);

      if (stance.done) {
        walk.current = null;
        frame.current = null;
        setWalking(false);
        arrive.current?.(tileNow.current);
      } else {
        frame.current = requestAnimationFrame(tick);
      }
    },
    [place],
  );

  const walkTo = useCallback(
    (destination: TilePoint) => {
      const from = nearestTile(at.current);
      const found = roads.route(from, destination);
      if (!found) return false;

      const path = joinRoute(at.current, found);
      stop();

      if (reducedMotion || path.length < 2) {
        const last = path[path.length - 1] ?? destination;
        const before = path[path.length - 2];
        walk.current = null;
        setWalking(false);
        place(
          last,
          before
            ? stanceAt(planWalk(path, 0), Infinity, "sw").facing
            : facingNow.current,
        );
        arrive.current?.(tileNow.current);
        return true;
      }

      walk.current = planWalk(path, -1);
      setWalking(true);
      frame.current = requestAnimationFrame(tick);
      return true;
    },
    [place, reducedMotion, roads, stop, tick],
  );

  const step = useCallback(
    (towards: Facing) => {
      const from = walk.current
        ? walk.current.path[walk.current.path.length - 1]
        : nearestTile(at.current);
      const { col, row } = STEP[towards];
      const next = { col: from.col + col, row: from.row + row };

      if (!roads.neighbours(from).some((tile) => sameTile(tile, next))) {
        // Turning on the spot says "not this way" without moving.
        if (!walk.current) place(at.current, towards);
        return false;
      }
      return walkTo(next);
    },
    [place, roads, walkTo],
  );

  const moveTo = useCallback(
    (to: TilePoint) => {
      stop();
      walk.current = null;
      setWalking(false);
      place(to, facingNow.current);
    },
    [place, stop],
  );

  const stance = useCallback(
    () => ({
      at: at.current,
      facing: facingNow.current,
      walking: walk.current !== null,
    }),
    [],
  );

  return { ref, tile, facing, walking, stance, walkTo, step, moveTo };
}
