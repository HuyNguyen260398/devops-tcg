"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { readAddress, writeAddress } from "@/lib/addresses";
import { FOCUS_ZOOM, NO_INSET, clampZoom } from "@/lib/camera";
import { toScreen, type ScreenPoint, type TilePoint } from "@/lib/iso";
import { flightTarget, popoverMode, popoverWidth } from "@/lib/popover";
import type { Facing } from "@/lib/walk";
import { buildingById } from "@/lib/world";
import type { TownBuilding, TownId } from "@/towns/town";
import { Arrival, ARRIVING_IN } from "./Arrival";
import { BuildingPanel } from "./BuildingPanel";
import { BuildingPopover } from "./BuildingPopover";
import { groundBottom, labelAnchor } from "./BuildingShell";
import { CityMap } from "./CityMap";
import { Dialog } from "./Dialog";
import { Directory } from "./Directory";
import { useCamera } from "./useCamera";
import { useIsWide } from "./useIsWide";
import { useReducedMotion } from "./useReducedMotion";
import { useTowns, wants } from "./useTowns";
import { useWalker } from "./useWalker";

interface CityShellProps {
  readonly initialSelectedId?: string | null;
  // For a page that opens on the second city: a service there, or none, and
  // what the page says until the city is there.
  readonly arrival?: {
    readonly id: string | null;
    readonly preview: ReactNode;
  };
}

// Width of the desktop directory, which floats over the map's left edge.
const DIRECTORY_WIDTH = 300;

// A world point where the camera has it on screen.
const onScreen = (
  point: ScreenPoint,
  camera: { x: number; y: number; zoom: number },
): ScreenPoint => ({
  x: point.x * camera.zoom + camera.x,
  y: point.y * camera.zoom + camera.y,
});

// Walk mode's keys: each arrow steps along the grid direction nearest it on
// screen, a quarter turn apart, and WASD do the same.
export const WALK_KEYS: Readonly<Record<string, Facing>> = {
  ArrowUp: "ne",
  ArrowRight: "se",
  ArrowDown: "sw",
  ArrowLeft: "nw",
  w: "ne",
  d: "se",
  s: "sw",
  a: "nw",
};

// The camera follows the robot only once it nears the edge of the view:
// this share of the view on each side is the margin it may not enter.
const FOLLOW_MARGIN = 0.2;

const tileCentre = ({ col, row }: TilePoint) =>
  toScreen({ col: col + 0.5, row: row + 0.5 });

// Half the width of a building's plot, in world pixels.
const reachOf = ({ ground }: TownBuilding) => (ground[1].x - ground[3].x) / 2;

const cityMap = () => document.querySelector<SVGSVGElement>(".city-map");

// The map itself, if the building is in the city that is not in front.
const focusBuilding = (id: string) => {
  (
    document.querySelector<SVGGElement>(
      `[data-building="${CSS.escape(id)}"]`,
    ) ?? cityMap()
  )?.focus();
};

export function CityShell({
  initialSelectedId = null,
  arrival,
}: CityShellProps) {
  // The city in front, and what leads to the other one.
  const { town, drawing, gate, setAway, lost, tryAgain } = useTowns();
  const { doors, buildingsAtDoor } = town.roads;
  const titleOf = (id: string) => town.byId(id)?.title ?? id;
  // Robot moves the reader started on the ground or with the keys pull the
  // camera along, until the reader moves the map by hand: the two would pull
  // it back and forth. A picked building has already been flown to.
  const following = useRef(false);
  const letGo = useCallback(() => {
    following.current = false;
  }, []);
  const controls = useCamera(town.bounds, letGo, gate?.reach);
  const wide = useIsWide();
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId,
  );
  // A picked building in the other city, until that is in front.
  const [bound, setBound] = useState<string | null>(arrival?.id ?? null);
  // Whether the page is opening on the second city, whether that has failed,
  // and how often it was tried again.
  const [arriving, setArriving] = useState(arrival !== undefined);
  const [stuck, setStuck] = useState(false);
  const [retries, setRetries] = useState(0);
  // An installed app without a connection has only the first page to answer
  // with, whatever the address.
  useEffect(() => {
    const { town, id } = readAddress(window.location.pathname);
    if (town !== "aws") return;
    setArriving(true);
    setBound(id);
  }, []);
  // The city Back or Forward leads to, with none of its buildings open.
  const [summons, summon] = useState<{ readonly to: TownId } | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const { flyTo, flyToAt, camera, viewport, flying } = controls;
  const measured = camera !== null && wide !== null;
  const reducedMotion = useReducedMotion();
  // Asked once, on arrival: opening a building rewrites the address.
  const [inDepth, setInDepth] = useState(false);
  // Everyone gets the 3D city; ?3d=0 in the address keeps the drawn map.
  useEffect(() => setInDepth(!wants("3d", "0")), []);
  const [walkMode, setWalkMode] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  // The card shows only its peek until the reader asks to read more.
  const [expanded, setExpanded] = useState(false);
  // The open card's content height, measured before the camera flies to it.
  const [card, setCard] = useState<{ id: string; height: number } | null>(null);
  // The building the camera last flew to, so a pick flies once.
  const [flownTo, setFlownTo] = useState<string | null>(null);
  // The building the robot is walking to, to say so when it gets there.
  const heading = useRef<string | null>(null);

  const walker = useWalker({
    // A deep link starts the robot at the building's door.
    start: (initialSelectedId && doors.get(initialSelectedId)) || town.spawn,
    reducedMotion,
    roads: town.roads,
    onArrive: (tile) => {
      const id = heading.current;
      heading.current = null;
      if (id) {
        setAnnouncement(`Arrived at ${titleOf(id)}`);
        return;
      }
      const [door] = buildingsAtDoor(tile);
      if (door) {
        setAnnouncement(`At ${titleOf(door)}. Press Enter to go in.`);
      }
    },
  });
  const { walkTo, step, moveTo, tile: robotTile, walking } = walker;

  // Where an address points, as a step for Back or in place of this one.
  const moveAddress = useCallback(
    (id: string | null, how: "pushState" | "replaceState" = "pushState") => {
      const address = writeAddress(
        { town: town.id, id },
        window.location.search,
      );
      if (window.location.pathname !== address.split("?")[0]) {
        window.history[how](null, "", address);
      }
    },
    [town],
  );

  const select = useCallback(
    (id: string, { keepExpanded = false } = {}) => {
      const building = town.byId(id);
      setBound(building ? null : id);
      if (!building) return;

      setArriving(false);
      setSelectedId(id);
      setFlownTo(null);
      if (!keepExpanded) setExpanded(false);
      moveAddress(id);
      // The card is already open; the camera flies once it has been measured,
      // and the robot sets off for the door.
      const door = doors.get(id);
      following.current = false;
      if (door) {
        // Said first, so a robot that arrives at once (reduced motion, or
        // already at the door) is announced as arrived instead.
        heading.current = id;
        setAnnouncement(`Walking to ${building.title}`);
        if (!walkTo(door)) heading.current = null;
      }
    },
    [walkTo, town, doors, moveAddress],
  );

  useEffect(() => {
    if (bound && town.byId(bound)) select(bound);
  }, [bound, town, select]);

  const walkOnGround = useCallback(
    (tile: TilePoint) => {
      if (!town.roads.isRoad(tile)) return;
      heading.current = null;
      following.current = true;
      walkTo(tile);
    },
    [walkTo, town],
  );

  // Keep the robot in view while it is followed, and bring it into view
  // when walk mode starts.
  useEffect(() => {
    if (!following.current || !camera || !viewport) return;
    const point = tileCentre(robotTile);
    const inset = NO_INSET;
    const x = point.x * camera.zoom + camera.x;
    const y = point.y * camera.zoom + camera.y;
    const width = viewport.width - inset.right;
    const height = viewport.height - inset.bottom;
    const inside =
      x > width * FOLLOW_MARGIN &&
      x < width * (1 - FOLLOW_MARGIN) &&
      y > height * FOLLOW_MARGIN &&
      y < height * (1 - FOLLOW_MARGIN);
    if (!inside) flyTo(point, inset);
    // Only a new tile or walk mode asks the question again; a camera move
    // does not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [robotTile, walkMode]);

  const doorHere = walkMode && !walking ? buildingsAtDoor(robotTile)[0] : null;

  const onMapKeyDown = useCallback(
    (event: ReactKeyboardEvent<SVGSVGElement>) => {
      if (walkMode && !event.defaultPrevented) {
        const facing =
          WALK_KEYS[event.key] ?? WALK_KEYS[event.key.toLowerCase()];
        if (facing && !event.altKey && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          heading.current = null;
          following.current = true;
          step(facing);
          return;
        }
        if (event.key === "Enter" && doorHere) {
          event.preventDefault();
          select(doorHere);
          return;
        }
      }
      controls.handlers.onKeyDown(event);
    },
    [walkMode, step, doorHere, select, controls.handlers],
  );

  const changeWalkMode = useCallback((on: boolean) => {
    setWalkMode(on);
    following.current = on;
    setAnnouncement(
      on
        ? "Walk mode on. The arrow keys move the robot."
        : "Walk mode off. The arrow keys move the map.",
    );
    // The keys work on the map, so walk mode hands it focus.
    if (on) cityMap()?.focus();
  }, []);

  const mapControls = useMemo(
    () => ({
      ...controls,
      handlers: { ...controls.handlers, onKeyDown: onMapKeyDown },
    }),
    [controls, onMapKeyDown],
  );

  // Back and Forward move between opened buildings without a reload.
  useEffect(() => {
    const onPopState = () => {
      const { town: to, id } = readAddress(window.location.pathname);
      const known = id && (to === "aws" ? town.id === to : buildingById(id));
      if (id && to === "devops") setAway(null);
      setBound(id && to === "aws" && !known ? id : null);
      setSelectedId(known ? id : null);
      // Without the way there, the cover is all there is of the second city.
      setArriving(to === "aws" && !gate);
      // A journey still under way elsewhere turns round.
      summon((last) => (id || (last?.to ?? town.id) === to ? null : { to }));
      setFlownTo(null);
      setExpanded(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [setAway, town, gate]);

  // Going to another city with nothing open is no step for Back, but a
  // refresh should open on the same city.
  const cityBefore = useRef(town.id);
  useEffect(() => {
    if (cityBefore.current === town.id) return;
    cityBefore.current = town.id;
    summon(null);
    if (!selectedId && !bound) moveAddress(null, "replaceState");
  }, [town, selectedId, bound, moveAddress]);

  // The tab's title follows the open building.
  useEffect(() => {
    if (arriving) return;
    const title = selectedId ? town.byId(selectedId)?.title : null;
    document.title = title ? `${title} · ${town.name}` : town.name;
  }, [selectedId, town, arriving]);

  // A picked building is flown to once its card has been measured, to where
  // both fit (flightTarget). A deep link waits for the map to be measured too.
  // Expanding the card never moves the camera.
  const directoryBeside = directoryOpen && wide === true;
  useLayoutEffect(() => {
    if (!measured || !camera || !viewport || !selectedId) return;
    if (flownTo === selectedId || card?.id !== selectedId) return;
    const building = town.byId(selectedId);
    if (!building) return;

    const anchor = labelAnchor(building);
    const zoom = clampZoom(Math.max(camera.zoom, FOCUS_ZOOM));
    const below = (groundBottom(building) - anchor.y) * zoom;
    const mode = popoverMode(viewport, wide === true, expanded);
    flyToAt(
      anchor,
      flightTarget({
        map: viewport,
        card: {
          width: popoverWidth(viewport, wide === true, mode),
          natural: card.height,
        },
        below,
        reach: reachOf(building) * zoom,
        left: directoryBeside ? DIRECTORY_WIDTH + 12 : 0,
        mode,
      }),
    );
    setFlownTo(selectedId);
  }, [
    measured,
    camera,
    viewport,
    selectedId,
    flownTo,
    card,
    flyToAt,
    directoryBeside,
    wide,
    expanded,
    town,
  ]);

  const leave = useCallback(() => {
    setBound(null);
    setSelectedId(null);
    setExpanded(false);
    moveAddress(null);
  }, [moveAddress]);
  const close = useCallback(() => {
    leave();
    if (selectedId) requestAnimationFrame(() => focusBuilding(selectedId));
  }, [selectedId, leave]);

  // Escape closes the card. A sheet open over it (the phone's directory) is a
  // Dialog, which takes its own Escape first.
  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedId, close]);

  const panel = useMemo(() => {
    const building = selectedId ? town.byId(selectedId) : undefined;
    if (!building) return null;

    return { building, ...town.around(building.id) };
  }, [selectedId, town]);

  const chooseFromDirectory = useCallback(
    (id: string) => {
      // The phone's directory is a sheet of its own; it steps aside for the
      // building's sheet.
      if (!wide) setDirectoryOpen(false);
      select(id);
    },
    [select, wide],
  );

  const shown = panel ? buildingById(panel.building.id) : undefined;
  const ways = {
    onClose: close,
    onPrevious: () => select(panel!.previous.id, { keepExpanded: true }),
    onNext: () => select(panel!.next.id, { keepExpanded: true }),
    expanded,
    onToggleExpanded: () => setExpanded((open) => !open),
  };
  const panelBody =
    panel && shown ? (
      <BuildingPanel
        concept={shown.concept}
        placement={shown.placement}
        district={shown.district}
        previous={buildingById(panel.previous.id)!.concept}
        next={buildingById(panel.next.id)!.concept}
        {...ways}
        after={
          gate ? <gate.Across id={shown.concept.id} onChoose={select} /> : null
        }
        focusOnOpen
      />
    ) : panel && gate ? (
      <gate.ServiceCard {...panel} {...ways} onChoose={select} />
    ) : null;

  // A list that is open stays as it is when the way to the other city comes:
  // somebody may be typing in it.
  const listed = useRef(gate);
  if (!directoryOpen) listed.current = gate;
  const directory = (autoFocusSearch = false) => {
    const props = {
      selectedId,
      onChoose: chooseFromDirectory,
      autoFocusSearch,
    };
    return listed.current ? (
      <listed.current.Directories
        {...props}
        town={arriving ? "aws" : town.id}
      />
    ) : (
      <Directory {...props} />
    );
  };

  const measureCard = useCallback(
    (height: number) => {
      if (!selectedId) return;
      setCard((current) =>
        current?.id === selectedId && current.height === height
          ? current
          : { id: selectedId, height },
      );
    },
    [selectedId],
  );

  const popover =
    panel && panelBody && camera && viewport && wide !== null ? (
      <BuildingPopover
        anchor={onScreen(labelAnchor(panel.building), camera)}
        ground={onScreen(
          { x: panel.building.centre.x, y: groundBottom(panel.building) },
          camera,
        )}
        map={viewport}
        wide={wide}
        reach={reachOf(panel.building) * camera.zoom}
        mode={popoverMode(viewport, wide, expanded)}
        flying={flying}
        contentKey={`${panel.building.id}:${expanded}`}
        natural={card?.id === selectedId ? card.height : 0}
        onMeasure={measureCard}
      >
        {panelBody}
      </BuildingPopover>
    ) : null;

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 border-b-chunky border-outline bg-paper-raised px-3 py-2">
        <h1 className="flex-1 text-lg font-bold">
          {arriving ? ARRIVING_IN : town.name}
          {town.tagline ? (
            <>
              {" "}
              <small className="tagline">{town.tagline}</small>
            </>
          ) : null}
        </h1>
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
          covered={arriving}
          controls={mapControls}
          selectedId={selectedId}
          onSelect={select}
          walker={walker}
          onGround={walkOnGround}
          walkMode={walkMode}
          onWalkModeChange={changeWalkMode}
          doorSign={doorHere ? `Enter ${titleOf(doorHere)}` : null}
          traffic={!reducedMotion}
          inDepth={inDepth}
          town={town}
          drawing={drawing}
          more={(scene) =>
            gate ? (
              <gate.Travel
                {...{ controls, scene, town, selectedId, heading, following }}
                {...{ bound, setBound, setAway, moveTo, leave, summons }}
                {...{ arriving, setArriving, setStuck, retries }}
                say={setAnnouncement}
                atOnce={reducedMotion}
              />
            ) : null
          }
        />
        {arriving ? (
          <Arrival
            stuck={stuck || lost}
            onRetry={() => (lost ? tryAgain : setRetries)((times) => times + 1)}
            onLeave={() => {
              setArriving(false);
              leave();
            }}
            home={town.name}
          >
            {arrival?.id === bound ? arrival?.preview : null}
          </Arrival>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
        {directoryOpen && wide ? (
          <aside
            aria-label="All buildings"
            className="panel-surface absolute bottom-3 left-3 top-3 overflow-hidden rounded-2xl border-chunky border-outline bg-paper-raised shadow-sticker"
            style={{ width: DIRECTORY_WIDTH }}
          >
            {directory()}
          </aside>
        ) : null}
        {popover}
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
          {directory(true)}
        </Dialog>
      ) : null}
    </div>
  );
}
