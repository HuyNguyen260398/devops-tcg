"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { districtById } from "@/data/districts";
import {
  conceptFor,
  idFromPath,
  pathFor,
  placementsIn,
} from "@/data/placements";
import type { Inset } from "@/lib/camera";
import { WORLD_BOUNDS, buildingById, type WorldBuilding } from "@/lib/world";
import { BuildingPanel } from "./BuildingPanel";
import { CityMap } from "./CityMap";
import { Dialog } from "./Dialog";
import { Directory } from "./Directory";
import { useCamera } from "./useCamera";
import { useIsWide } from "./useIsWide";

interface CityShellProps {
  readonly initialSelectedId?: string | null;
}

// Width of the desktop panel, which floats over the map's right edge.
export const PANEL_WIDTH = 420;
// Width of the desktop directory, which floats over the map's left edge.
const DIRECTORY_WIDTH = 300;
// Share of the screen the phone's sheet covers.
const SHEET_SHARE = 0.6;

const insetFor = (wide: boolean): Inset =>
  wide
    ? { right: PANEL_WIDTH + 16, bottom: 0 }
    : { right: 0, bottom: window.innerHeight * SHEET_SHARE };

// Aim at the middle of the building, not its ground, so its roof shows too.
const aimAt = (building: WorldBuilding) => ({
  x: building.centre.x,
  y: building.centre.y - building.shape.height / 2,
});

const BASE_TITLE = "DevOps City";

const focusBuilding = (id: string) => {
  document
    .querySelector<SVGGElement>(`[data-building="${CSS.escape(id)}"]`)
    ?.focus();
};

export function CityShell({ initialSelectedId = null }: CityShellProps) {
  const controls = useCamera(WORLD_BOUNDS);
  const wide = useIsWide();
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId,
  );
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const { flyTo, camera } = controls;
  const measured = camera !== null && wide !== null;

  const select = useCallback(
    (id: string) => {
      const building = buildingById(id);
      if (!building) return;

      setSelectedId(id);
      if (window.location.pathname !== pathFor(id)) {
        window.history.pushState(null, "", pathFor(id));
      }
      if (wide !== null) flyTo(aimAt(building), insetFor(wide));
    },
    [flyTo, wide],
  );

  // Back and Forward move between opened buildings without a reload.
  useEffect(() => {
    const onPopState = () => {
      const id = idFromPath(window.location.pathname);
      setSelectedId(id && buildingById(id) ? id : null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // The tab's title follows the open building.
  useEffect(() => {
    const title = selectedId ? buildingById(selectedId)?.concept.title : null;
    document.title = title ? `${title} · ${BASE_TITLE}` : BASE_TITLE;
  }, [selectedId]);

  // A building chosen before the map was measured (a deep link) is flown to
  // once it has been.
  const [flownTo, setFlownTo] = useState<string | null>(null);
  useEffect(() => {
    if (!measured || !selectedId || flownTo === selectedId) return;
    const building = buildingById(selectedId);
    if (building) flyTo(aimAt(building), insetFor(wide === true));
    setFlownTo(selectedId);
  }, [measured, selectedId, flownTo, flyTo, wide]);

  const close = useCallback(() => {
    const id = selectedId;
    setSelectedId(null);
    if (window.location.pathname !== "/") {
      window.history.pushState(null, "", "/");
    }
    // The sheet's Dialog hands focus back itself; the side panel does not.
    if (id && wide) requestAnimationFrame(() => focusBuilding(id));
  }, [selectedId, wide]);

  // Escape closes the side panel. The phone's sheet is a Dialog, which
  // handles its own Escape.
  useEffect(() => {
    if (!selectedId || !wide) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedId, wide, close]);

  const panel = useMemo(() => {
    const building = selectedId ? buildingById(selectedId) : undefined;
    if (!building) return null;

    const tour = placementsIn(building.placement.district);
    const at = tour.findIndex(
      ({ conceptId }) => conceptId === building.concept.id,
    );
    const previous = tour[(at - 1 + tour.length) % tour.length];
    const next = tour[(at + 1) % tour.length];

    return {
      building,
      previous,
      next,
      district: districtById(building.placement.district),
    };
  }, [selectedId]);

  const chooseFromDirectory = useCallback(
    (id: string) => {
      // The phone's directory is a sheet of its own; it steps aside for the
      // building's sheet.
      if (!wide) setDirectoryOpen(false);
      select(id);
    },
    [select, wide],
  );

  const panelBody = panel ? (
    <BuildingPanel
      concept={panel.building.concept}
      placement={panel.building.placement}
      district={panel.district}
      previous={conceptFor(panel.previous)}
      next={conceptFor(panel.next)}
      onClose={close}
      onPrevious={() => select(panel.previous.conceptId)}
      onNext={() => select(panel.next.conceptId)}
      focusOnOpen={wide === true}
    />
  ) : null;

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 border-b-chunky border-outline bg-paper-raised px-3 py-2">
        <h1 className="flex-1 text-lg font-bold">DevOps City</h1>
        <button
          type="button"
          className="sticker-button flex items-center gap-2"
          aria-expanded={wide ? directoryOpen : undefined}
          aria-haspopup={wide ? undefined : "dialog"}
          onClick={() => setDirectoryOpen((open) => !open)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-5 w-5 fill-none stroke-current"
            strokeWidth={2.2}
            strokeLinecap="round"
          >
            <path d="M4 5h12M4 10h12M4 15h12" />
          </svg>
          All buildings
        </button>
      </header>
      <main className="relative min-h-0 flex-1">
        <CityMap
          controls={controls}
          selectedId={selectedId}
          onSelect={select}
        />
        {directoryOpen && wide ? (
          <aside
            aria-label="All buildings"
            className="panel-surface absolute bottom-3 left-3 top-3 overflow-hidden rounded-2xl border-chunky border-outline bg-paper-raised shadow-sticker"
            style={{ width: DIRECTORY_WIDTH }}
          >
            <Directory selectedId={selectedId} onChoose={chooseFromDirectory} />
          </aside>
        ) : null}
        {panelBody && wide ? (
          <aside
            className="panel-surface absolute bottom-3 right-3 top-3 overflow-hidden rounded-2xl border-chunky border-outline bg-paper-raised shadow-sticker"
            style={{ width: PANEL_WIDTH }}
          >
            {panelBody}
          </aside>
        ) : null}
      </main>
      {directoryOpen && wide === false ? (
        <Dialog
          label="All buildings"
          onClose={() => setDirectoryOpen(false)}
          placement="bottom"
          className="directory-sheet rounded-t-2xl border-chunky border-outline bg-paper-raised"
        >
          <div className="flex items-center justify-between px-3 pt-3">
            <p className="text-base font-bold">All buildings</p>
            <button
              type="button"
              className="map-button"
              aria-label="Close"
              onClick={() => setDirectoryOpen(false)}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
          <Directory
            selectedId={selectedId}
            onChoose={chooseFromDirectory}
            autoFocusSearch
          />
        </Dialog>
      ) : null}
      {panelBody && wide === false ? (
        <Dialog
          label={panel?.building.concept.title ?? ""}
          onClose={close}
          placement="bottom"
          className="panel-sheet rounded-t-2xl border-chunky border-outline bg-paper-raised"
          fallbackFocus={() =>
            selectedId
              ? document.querySelector<HTMLElement>(
                  `[data-building="${CSS.escape(selectedId)}"]`,
                )
              : null
          }
        >
          {panelBody}
        </Dialog>
      ) : null}
    </div>
  );
}
