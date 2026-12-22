"use client";

import type { MouseEvent } from "react";
import { Parks } from "@/art/town/Parks";
import { TownRoads } from "@/art/town/Roads";
import { DesertBehind, DesertInFront } from "@/art/town/Outskirts";
import { TownSquare } from "@/art/town/TownSquare";
import { LABEL_ZOOM, zoomBand } from "@/lib/camera";
import { toScreen, toTile, type TilePoint } from "@/lib/iso";
import { PropArt } from "@/art/town/Props";
import { depthKey } from "@/lib/iso";
import { PROPS, type Prop } from "@/lib/props";
import { buildingById, slotFor, worldBuildings } from "@/lib/world";
import { CarArt } from "@/art/town/Car";
import { Avatar } from "./Avatar";
import { BuildingLabel, BuildingShell } from "./BuildingShell";
import { Ground } from "./Ground";
import type { CameraControls } from "./useCamera";
import { VEHICLES, useTraffic } from "./useTraffic";
import type { Walker } from "./useWalker";

interface CityMapProps {
  readonly controls: CameraControls;
  readonly selectedId: string | null;
  readonly onSelect: (id: string) => void;
  readonly walker?: Pick<Walker, "ref" | "tile" | "facing" | "walking">;
  // A click or tap on the ground, as the tile under it.
  readonly onGround?: (tile: TilePoint) => void;
  readonly walkMode?: boolean;
  readonly onWalkModeChange?: (on: boolean) => void;
  // Shown over the robot while it stands at a door in walk mode.
  readonly doorSign?: string | null;
  // Whether the cars drive. Off, they wait where they start.
  readonly traffic?: boolean;
}

export function CityMap({
  controls,
  selectedId,
  onSelect,
  walker,
  onGround,
  walkMode = false,
  onWalkModeChange,
  doorSign = null,
  traffic = false,
}: CityMapProps) {
  const { ref, camera, flying, handlers, zoomBy, fitAll } = controls;
  const selected = selectedId ? buildingById(selectedId) : undefined;
  // The robot is drawn among the buildings and props, so it passes behind
  // the ones nearer the viewer. Everything shares one keyed list, so as it
  // changes places React moves its node and never remounts a building.
  const robot = walker
    ? {
        slot: slotFor(walker.tile),
        depth: depthKey(walker.tile),
        node: <Avatar key="avatar" walker={walker} />,
      }
    : null;
  // The cars go in the same list, and move through it as they drive.
  const { cars, refFor } = useTraffic(traffic);
  const movers: Standing[] = [
    ...cars.map(({ tile, facing }, i) => ({
      slot: slotFor(tile),
      depth: depthKey(tile),
      node: (
        <g
          key={VEHICLES[i].id}
          ref={refFor(i)}
          className="city-car"
          aria-hidden="true"
          data-car={VEHICLES[i].id}
          data-tile={`${tile.col},${tile.row}`}
        >
          <CarArt facing={facing} tone={VEHICLES[i].tone} />
        </g>
      ),
    })),
    ...(robot ? [robot] : []),
  ];
  const onClick = (event: MouseEvent<SVGSVGElement>) => {
    if (!camera || !onGround) return;
    if ((event.target as Element).closest("[data-building]")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const world = {
      x: (event.clientX - rect.left - camera.x) / camera.zoom,
      y: (event.clientY - rect.top - camera.y) / camera.zoom,
    };
    const { col, row } = toTile(world);
    onGround({ col: Math.floor(col), row: Math.floor(row) });
  };
  const shell = (building: (typeof worldBuildings)[number]) => (
    <BuildingShell
      key={building.concept.id}
      building={building}
      selected={building.concept.id === selectedId}
      onSelect={onSelect}
    />
  );

  return (
    <div className="relative h-full w-full overflow-hidden">
      <svg
        ref={ref}
        className="city-map h-full w-full"
        role="application"
        aria-label="DevOps City map"
        aria-roledescription="map"
        tabIndex={0}
        data-labels={camera && camera.zoom >= LABEL_ZOOM ? "all" : "hover"}
        {...handlers}
        onClick={onClick}
      >
        {camera ? (
          <g
            className="city-world"
            data-flying={flying ? "" : undefined}
            data-zoom-band={zoomBand(camera.zoom)}
            style={{
              transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`,
            }}
          >
            <DesertBehind moving={traffic} />
            <Ground />
            <TownRoads />
            <Parks />
            <TownSquare />
            {worldBuildings
              .map((building, i) => [...standingIn(i, movers), shell(building)])
              .concat([standingIn(worldBuildings.length, movers)])
              .flat()}
            <DesertInFront moving={traffic} />
            {selected ? (
              <BuildingLabel building={selected} className="selected-label" />
            ) : null}
            {walker && doorSign ? (
              <DoorSign tile={walker.tile} text={doorSign} />
            ) : null}
          </g>
        ) : null}
      </svg>
      <div className="map-controls absolute bottom-3 right-3 flex flex-col gap-2">
        {onWalkModeChange ? (
          <button
            type="button"
            className="map-button"
            aria-label="Walk mode"
            aria-pressed={walkMode}
            title="Walk mode: the arrow keys move the robot"
            onClick={() => onWalkModeChange(!walkMode)}
          >
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="M6 4h8v6H6zM8 7h.01M12 7h.01M10 4V2M5 13h10v3H5zM7 16v2M13 16v2" />
            </svg>
          </button>
        ) : null}
        <button
          type="button"
          className="map-button"
          aria-label="Zoom in"
          onClick={() => zoomBy(1.4)}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <path d="M10 4v12M4 10h12" />
          </svg>
        </button>
        <button
          type="button"
          className="map-button"
          aria-label="Zoom out"
          onClick={() => zoomBy(1 / 1.4)}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <path d="M4 10h12" />
          </svg>
        </button>
        <button
          type="button"
          className="map-button"
          aria-label="Show the whole city"
          onClick={fitAll}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" />
          </svg>
        </button>
      </div>
    </div>
  );
}

interface Standing {
  readonly slot: number;
  readonly depth: number;
  readonly node: JSX.Element;
}

// Each prop's place in the painter's order, worked out once: the props before
// each building, back to front.
const PROPS_AT = new Map<number, Standing[]>();
PROPS.map((prop: Prop) => ({
  slot: slotFor(prop.tile, prop.size),
  depth: depthKey(prop.tile, prop.size),
  node: <PropArt key={prop.id} prop={prop} />,
}))
  .sort((a, b) => a.depth - b.depth)
  .forEach((item) =>
    PROPS_AT.set(item.slot, [...(PROPS_AT.get(item.slot) ?? []), item]),
  );

// What stands just before building `slot` in the painter's order: its props
// and whatever moves (the cars, the robot) that is there, back to front.
const standingIn = (
  slot: number,
  movers: readonly Standing[],
): JSX.Element[] => {
  const props = PROPS_AT.get(slot) ?? [];
  const here = movers.filter((item) => item.slot === slot);
  const standing =
    here.length > 0
      ? [...props, ...here].sort((a, b) => a.depth - b.depth)
      : props;
  return standing.map(({ node }) => node);
};

// Monospace text, so the sign's width follows from its length.
const SIGN_FONT = 13;

// "Enter DNS": what Enter does while the robot stands at a door.
function DoorSign({ tile, text }: { tile: TilePoint; text: string }) {
  const { x, y } = toScreen({ col: tile.col + 0.5, row: tile.row + 0.5 });
  const width = text.length * SIGN_FONT * 0.6 + 18;
  return (
    <g
      className="door-sign"
      transform={`translate(${x} ${y - 52})`}
      aria-hidden="true"
    >
      <rect x={-width / 2} y={-13} width={width} height={24} rx={12} />
      <text textAnchor="middle" dominantBaseline="middle">
        {text}
      </text>
    </g>
  );
}
