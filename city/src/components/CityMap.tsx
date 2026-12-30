"use client";

import {
  memo,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Hawks } from "@/art/town/Wildlife";
import { LABEL_ZOOM, zoomBand } from "@/lib/camera";
import { bodyOf, type LookId } from "@/lib/fleet";
import { toScreen, toTile, type Footprint, type TilePoint } from "@/lib/iso";
import { depthKey } from "@/lib/iso";
import { VehicleArt } from "@/art/town/Vehicle";
import { Avatar } from "./Avatar";
import { HABITATS } from "@/lib/wildlife";
import { BuildingLabel } from "./BuildingShell";
import { SceneCanvas } from "./SceneCanvas";
import type { CityScene } from "@/scene/CityScene";
import { TimeButton } from "./TimeButton";
import type { CameraControls } from "./useCamera";
import { useCityScene } from "./useCityScene";
import { useLifted } from "./useLifted";
import { useOffScreen } from "./useOffScreen";
import { inCloudCity } from "@/lib/traffic";
import { VEHICLES, useTraffic, type Traffic } from "./useTraffic";
import type { Facing } from "@/lib/walk";
import type { Walker } from "./useWalker";
import { devops, devopsDrawing } from "@/towns/devops";
import type { Standing, Town, TownDrawing } from "@/towns/town";

interface CityMapProps {
  readonly controls: CameraControls;
  readonly selectedId: string | null;
  readonly onSelect: (id: string) => void;
  readonly walker?: Pick<
    Walker,
    "ref" | "tile" | "facing" | "walking" | "stance"
  >;
  // A click or tap on the ground, as the tile under it.
  readonly onGround?: (tile: TilePoint) => void;
  readonly walkMode?: boolean;
  readonly onWalkModeChange?: (on: boolean) => void;
  // Shown over the robot while it stands at a door in walk mode.
  readonly doorSign?: string | null;
  // Whether the cars drive. Off, they wait where they start.
  readonly traffic?: boolean;
  // Whether the 3D city may take over the drawing.
  readonly inDepth?: boolean;
  // The city whose buildings can be touched, and its drawing.
  readonly town?: Town;
  readonly drawing?: TownDrawing;
  // Something covers it, so no key or screen reader should get to it.
  readonly covered?: boolean;
  // More controls, which may need the 3D city.
  readonly more?: (scene: CityScene | null) => ReactNode;
}

// How long the 3D city takes to fade in over the map (globals.css).
const FADE = 400;
const SAGUAROS = HABITATS.find(({ kind }) => kind === "saguaro")!;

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
  inDepth = false,
  town = devops,
  drawing = devopsDrawing,
  more,
  covered = false,
}: CityMapProps) {
  const {
    ref,
    camera,
    viewport,
    flying,
    travelling,
    handlers,
    zoomBy,
    fitAll,
  } = controls;
  const selected = selectedId ? town.byId(selectedId) : undefined;
  const world = useRef<SVGGElement>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const { status, scene } = useCityScene({
    enabled: inDepth,
    canvas,
    mapShown: camera !== null,
  });
  // Once the 3D has faded in, the map gives up its drawing and keeps what a
  // reader can touch.
  const [bare, setBare] = useState(false);
  useEffect(() => {
    if (status !== "ready") {
      setBare(false);
      return;
    }
    if (!traffic) {
      setBare(true);
      return;
    }
    const id = setTimeout(() => setBare(true), FADE);
    return () => clearTimeout(id);
  }, [status, traffic]);
  const { cars, refFor, seconds } = useTraffic(
    traffic && !bare,
    drawing.stretches,
    town.id === "aws",
  );
  const lifted = useLifted(scene, selectedId);
  // A glide passes over buildings that neither of its ends shows.
  useOffScreen(town.buildings, world, camera, viewport, !bare && !flying);
  const onClick = (event: MouseEvent<SVGSVGElement>) => {
    if (!camera) return;
    if ((event.target as Element).closest("[data-building]")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const world = {
      x: (event.clientX - rect.left - camera.x) / camera.zoom,
      y: (event.clientY - rect.top - camera.y) / camera.zoom,
    };
    const { col, row } = toTile(world);
    const tile = { col: Math.floor(col), row: Math.floor(row) };
    // Far out the plots catch no taps themselves (globals.css), so one that
    // lands in the gap of a gate is still that building's.
    const on = town.on(tile);
    if (on) onSelect(on.id);
    else onGround?.(tile);
  };

  return (
    <div
      className="city-view relative h-full w-full overflow-hidden"
      data-scene={status}
      data-bare={bare ? "" : undefined}
      data-open={selectedId ? "" : undefined}
      // React 18 does not know the word, and passes on a string.
      {...((covered ? { inert: "" } : null) as object | null)}
    >
      {inDepth ? (
        <SceneCanvas
          canvasRef={setCanvas}
          scene={scene}
          camera={camera}
          viewport={viewport}
          flying={flying}
          travelling={travelling}
          world={world}
          walker={walker}
          moving={traffic}
          seconds={seconds}
        />
      ) : null}
      <svg
        ref={ref}
        className="city-map relative h-full w-full"
        role="application"
        aria-label={`${town.name} map`}
        aria-roledescription="map"
        tabIndex={0}
        data-labels={camera && camera.zoom >= LABEL_ZOOM ? "all" : "hover"}
        {...handlers}
        {...lifted}
        onClick={onClick}
      >
        {camera ? (
          <g
            ref={world}
            className="city-world"
            data-flying={flying ? "" : undefined}
            data-travelling={travelling ? "" : undefined}
            data-zoom-band={zoomBand(camera.zoom)}
            style={{
              transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`,
            }}
          >
            {bare ? null : <drawing.Ground moving={traffic} />}
            <Standings
              town={town}
              drawing={drawing}
              outlines={(bare && scene?.outlines) || null}
              cars={cars}
              refFor={refFor}
              selectedId={selectedId}
              onSelect={onSelect}
              robotRef={walker?.ref}
              robotTile={walker?.tile}
              facing={walker?.facing}
              walking={walker?.walking}
            />
            {bare ? (
              <g className="desert" aria-hidden="true">
                <Hawks h={SAGUAROS} moving={traffic} />
              </g>
            ) : (
              <drawing.Front moving={traffic} />
            )}
            {selected ? (
              <BuildingLabel building={selected} className="selected-label" />
            ) : null}
            {walker && doorSign ? (
              <DoorSign tile={walker.tile} text={doorSign} />
            ) : null}
          </g>
        ) : null}
      </svg>
      {/* In the page's own HTML, so it is there before any script is. */}
      {camera ? null : <p className="map-loading">Drawing the city…</p>}
      <div className="map-controls absolute bottom-3 right-3 flex flex-col gap-2">
        {scene ? <TimeButton scene={scene} fades={traffic} /> : null}
        {more?.(scene)}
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

// What stands just before building `slot` in the painter's order: its props
// and whatever moves (the cars, the robot) that is there, back to front.
const standingIn = (
  slot: number,
  movers: readonly Standing[],
  props: readonly Standing[],
): JSX.Element[] => {
  const here = movers.filter((item) => item.slot === slot);
  const standing =
    here.length > 0
      ? [...props, ...here].sort((a, b) => a.depth - b.depth)
      : props;
  return standing.map(({ node }) => node);
};

// The tiles a vehicle may stand on while its centre is on `tile`: one more at
// each end of a long one, so nothing beside its ends is drawn over them.
const groundUnder = (
  look: LookId,
  { col, row }: TilePoint,
  facing: Facing,
): [TilePoint, Footprint] => {
  const more = bodyOf(look).length > 1 ? 1 : 0;
  return facing === "se" || facing === "nw"
    ? [
        { col: col - more, row },
        { cols: 1 + more * 2, rows: 1 },
      ]
    : [
        { col, row: row - more },
        { cols: 1, rows: 1 + more * 2 },
      ];
};

interface StandingsProps extends Traffic {
  readonly town: Town;
  readonly drawing: TownDrawing;
  // The buildings' shapes, once the 3D city draws them. Then only they and
  // the robot are here.
  readonly outlines: CityScene["outlines"] | null;
  readonly selectedId: string | null;
  readonly onSelect: (id: string) => void;
  readonly robotRef?: Walker["ref"];
  readonly robotTile?: Walker["tile"];
  readonly facing?: Walker["facing"];
  readonly walking?: Walker["walking"];
}

// Everything that stands on the ground, back to front. The cars and the robot
// are drawn among the buildings and props, so they pass behind the ones nearer
// the viewer. All of it shares one keyed list, so as one changes places React
// moves its node and never remounts a building.
// Memoised, and given the robot's parts rather than the walker, which is new on
// every render: a step of a pan then moves one transform and compares nothing
// on the map.
const Standings = memo(function Standings({
  town,
  drawing,
  outlines,
  cars,
  refFor,
  selectedId,
  onSelect,
  robotRef,
  robotTile,
  facing,
  walking,
}: StandingsProps) {
  const shown = outlines ? [] : cars;
  const movers: Standing[] = [];
  shown.forEach(({ tile, facing: heading }, i) => {
    const { id, look } = VEHICLES[i];
    if (town.id !== "aws" && inCloudCity(VEHICLES[i])) return;
    movers.push({
      slot: town.slotFor(...groundUnder(look, tile, heading)),
      depth: depthKey(tile),
      node: (
        <g
          key={id}
          ref={refFor(i)}
          className="city-car"
          aria-hidden="true"
          data-car={id}
          data-tile={`${tile.col},${tile.row}`}
        >
          <VehicleArt facing={heading} look={look} />
        </g>
      ),
    });
  });
  if (robotRef && robotTile && facing && walking !== undefined) {
    movers.push({
      slot: town.slotFor(robotTile),
      depth: depthKey(robotTile),
      node: (
        <Avatar
          key="avatar"
          walker={{ ref: robotRef, tile: robotTile, facing, walking }}
        />
      ),
    });
  }

  const standing = (slot: number) =>
    standingIn(slot, movers, (!outlines && drawing.props.get(slot)) || []);

  return (
    <>
      {town.buildings
        .map((building, i) => [
          ...standing(i),
          <drawing.Shell
            key={building.id}
            building={building}
            selected={building.id === selectedId}
            onSelect={onSelect}
            outline={outlines?.get(building.id)}
          />,
        ])
        .concat([standing(town.buildings.length)])
        .flat()}
    </>
  );
});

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
