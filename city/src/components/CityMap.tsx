"use client";

import { Parks } from "@/art/town/Parks";
import { TownRoads } from "@/art/town/Roads";
import { TownSquare } from "@/art/town/TownSquare";
import { districts } from "@/data/districts";
import { LABEL_ZOOM, zoomBand } from "@/lib/camera";
import { buildingById, walkerSlot, worldBuildings } from "@/lib/world";
import { Avatar } from "./Avatar";
import { DistrictIsland, DistrictName } from "./DistrictIsland";
import { BuildingLabel, BuildingShell } from "./BuildingShell";
import { Ground } from "./Ground";
import type { CameraControls } from "./useCamera";
import type { Walker } from "./useWalker";

interface CityMapProps {
  readonly controls: CameraControls;
  readonly selectedId: string | null;
  readonly onSelect: (id: string) => void;
  readonly walker?: Pick<Walker, "ref" | "tile" | "facing" | "walking">;
}

export function CityMap({
  controls,
  selectedId,
  onSelect,
  walker,
}: CityMapProps) {
  const { ref, camera, flying, handlers, zoomBy, fitAll } = controls;
  const selected = selectedId ? buildingById(selectedId) : undefined;
  // The robot is drawn among the buildings, so it passes behind the ones
  // nearer the viewer. They share one keyed list, so as it changes places
  // React moves its node and never remounts a building.
  const slot = walker ? walkerSlot(walker.tile) : worldBuildings.length;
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
            <Ground />
            <TownRoads />
            <Parks />
            <TownSquare />
            {districts.map((district) => (
              <DistrictIsland key={district.id} district={district} />
            ))}
            {[
              ...worldBuildings.slice(0, slot).map(shell),
              walker ? <Avatar key="avatar" walker={walker} /> : null,
              ...worldBuildings.slice(slot).map(shell),
            ]}
            {districts.map((district) => (
              <DistrictName key={district.id} district={district} />
            ))}
            {selected ? (
              <BuildingLabel building={selected} className="selected-label" />
            ) : null}
          </g>
        ) : null}
      </svg>
      <div className="map-controls absolute bottom-3 right-3 flex flex-col gap-2">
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
