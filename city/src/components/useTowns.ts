"use client";

import { useEffect, useState } from "react";
import { DesertBehind, DesertInFront } from "@/art/town/Outskirts";
import { readAddress } from "@/lib/addresses";
import { matchRank } from "@/lib/directory";
import { whenIdle } from "@/lib/whenIdle";
import { DevopsGround, devops, devopsDrawing, inSlots } from "@/towns/devops";
import { lent } from "@/towns/lent";
import { boundsOf, slotAmong, townOf, type Place } from "@/towns/town";
import { PanelBody, PanelHeader, PanelTour, ReadMore } from "./BuildingPanel";
import { BuildingButton } from "./BuildingShell";
import { BuildingList, devopsListing } from "./Directory";

Object.assign(lent, {
  devops,
  devopsDrawing,
  DevopsGround,
  DesertBehind,
  DesertInFront,
  BuildingButton,
  BuildingList,
  devopsListing,
  PanelBody,
  ReadMore,
  PanelHeader,
  PanelTour,
  matchRank,
  boundsOf,
  inSlots,
  slotAmong,
  townOf,
} satisfies typeof lent);

// What the address asks for, as in ?3d=0.
export const wants = (name: string, value: string) =>
  new URLSearchParams(window.location.search).get(name) === value;

type Gate = typeof import("@/towns/aws/gate");

const HOME: Place = { town: devops, drawing: devopsDrawing };

// Which city is in front. `gate` holds everything that leads to the second
// one. It comes once the first is on screen and the browser is idle, or at
// once for an address in the second.
export function useTowns() {
  const [gate, setGate] = useState<Gate | null>(null);
  // The second city, while it is in front.
  const [away, setAway] = useState<Place | null>(null);
  // Whether the way to it did not load, which only its own pages say, and how
  // often it was tried.
  const [lost, setLost] = useState(false);
  const [tries, tryAgain] = useState(0);
  useEffect(() => {
    setLost(false);
    const load = () =>
      void import(
        /* webpackChunkName: "town-aws-gate" */ "@/towns/aws/gate"
      ).then(setGate, () => setLost(true));
    if (readAddress(window.location.pathname).town !== "aws")
      return whenIdle(load);
    load();
  }, [tries]);
  return {
    ...(away ?? gate?.home ?? HOME),
    gate,
    setAway,
    lost,
    tryAgain,
  };
}
