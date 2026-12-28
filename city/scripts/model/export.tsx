import { renderToStaticMarkup } from "react-dom/server";
import type { Point3 } from "@/art/kit";
import type { CameraControls } from "@/components/useCamera";
import { IN_THE_WAY, type CityModel, type MeshData } from "@/scene/modelFormat";
import type { TilePoint } from "@/lib/iso";
import type { InTheWay } from "@/lib/clearing";
import type { Facing } from "@/lib/walk";
import { MeshBuilder, castBlock, liftDrawing } from "./lift";
import { createPaint } from "./paint";

// Draws the city exactly as the page does, with a recording running, and
// lifts the drawing into the 3D model. New art needs nothing here: whatever
// the map draws, the model gets.

// How far out the shadows reach: past the ring avenue and the welcome sign.
const CAST_EDGE = 8;

// Moves a mesh so that `centre` is its origin.
const about = (mesh: MeshData, centre: Point3): MeshData => {
  const { u, v, z } = centre;
  return {
    ...mesh,
    positions: mesh.positions.map((n, i) => n - [u, v, z][i % 3]),
  };
};

// A piece of ground longer than this is the highway, which stays.
const LONGEST = 50;
// How far from its foot a plant or a pole can reach, in tiles.
const STREWN_REACH = 1;

// Marks the triangles of what makes way for the second city, so the scene can
// drop them. A plant or a pole owns the triangles nearest to it.
const markInTheWay = (
  mesh: MeshData,
  { landforms, scrub, poles }: InTheWay,
  strewn: readonly { readonly thing: unknown; readonly at: TilePoint }[],
): MeshData => {
  const gone: ReadonlySet<unknown> = new Set([...scrub, ...poles]);
  const rocks = [...landforms].map(({ centre, base }) => ({
    centre,
    reach:
      Math.max(
        ...base.map((b) => Math.hypot(b.col - centre.col, b.row - centre.row)),
      ) + 0.1,
  }));
  const parts = mesh.parts.slice();
  for (let i = 0; i < mesh.index.length; i += 3) {
    const corners = mesh.index.slice(i, i + 3);
    if (parts[corners[0]] !== 0) continue;
    const across = [...corners].map((c) => mesh.positions[c * 3]);
    if (Math.max(...across) - Math.min(...across) > LONGEST) continue;
    const middle = (axis: 0 | 1) =>
      corners.reduce((sum, c) => sum + mesh.positions[c * 3 + axis], 0) / 3;
    const [col, row] = [middle(0), middle(1)];
    const from = (at: TilePoint) => Math.hypot(at.col - col, at.row - row);
    const inRock = rocks.some(({ centre, reach }) => from(centre) < reach);
    const nearest = strewn.reduce((a, b) => (from(b.at) < from(a.at) ? b : a));
    if (
      inRock ||
      (gone.has(nearest.thing) && from(nearest.at) < STREWN_REACH)
    ) {
      corners.forEach((c) => (parts[c] = IN_THE_WAY));
    }
  }
  return { ...mesh, parts };
};

const parse = (markup: string): Element =>
  new DOMParser().parseFromString(`<main>${markup}</main>`, "text/html").body
    .firstElementChild!;

export const exportCity = async (css: string): Promise<CityModel> => {
  // The desert, the parks and the cars work out some shapes as they load, so
  // the recording starts before any of the art is imported.
  const { startRecording, stopRecording } = await import("@/art/record");
  const recording = startRecording();
  try {
    const { CityMap } = await import("@/components/CityMap");
    const { VehicleArt, VEHICLE_ORIGIN } = await import("@/art/town/Vehicle");
    const { CourierRobot } = await import("@/art/avatar/CourierRobot");
    const { LOOK_IDS } = await import("@/lib/fleet");
    const { LAMPS } = await import("@/lib/streets");
    const { worldBuildings } = await import("@/lib/world");
    const { CITY_SIZE } = await import("@/data/cityGrid");
    const { FACINGS } = await import("@/lib/walk");
    const { inTheWayOf } = await import("@/lib/clearing");
    const { POLES } = await import("@/lib/outskirts");
    const { SCRUB_CLEAR } = await import("@/lib/wildlife");
    const { AWS_GROUND } = await import("@/towns/aws/place");

    const paintOf = createPaint(css);
    const partIds = worldBuildings.map(({ concept }) => concept.id);

    const controls: CameraControls = {
      ref: () => {},
      camera: { x: 0, y: 0, zoom: 1 },
      viewport: null,
      flying: false,
      travelling: false,
      handlers: {} as CameraControls["handlers"],
      flyTo: () => {},
      flyToAt: () => {},
      fitAll: () => {},
      travelTo: () => {},
      zoomBy: () => {},
    };
    const page = parse(
      renderToStaticMarkup(
        <CityMap controls={controls} selectedId={null} onSelect={() => {}} />,
      ),
    );
    const map = page.querySelector("svg.city-map")!;

    const city = new MeshBuilder();
    liftDrawing(map, {
      recording,
      paintOf,
      into: (element) => {
        if (element.closest(".windmill-sails")) return null;
        const id = element
          .closest("[data-building]")
          ?.getAttribute("data-building");
        return { mesh: city, part: id ? partIds.indexOf(id) + 1 : 0 };
      },
    });

    const casters = new MeshBuilder();
    recording.solids
      .filter(
        ({ u, v }) =>
          u > -CAST_EDGE * 2 &&
          v > -CAST_EDGE &&
          u < CITY_SIZE.cols + CAST_EDGE &&
          v < CITY_SIZE.rows + CAST_EDGE &&
          // The cars' own drawing frame is the world's top corner.
          !(u >= 0 && u < 2 && v >= 0 && v < 2),
      )
      .forEach((solid) => castBlock(casters, solid));

    const drawn = page.querySelector(".windmill-sails")!;
    const [x, y] = drawn.getAttribute("data-hub")!.split(",").map(Number);
    const hub = recording.pointAt(x, y);
    if (!hub) throw new Error("the windmill's hub was not recorded");
    const mill = drawn
      .closest("[data-building]")!
      .getAttribute("data-building")!;
    const millPart = partIds.indexOf(mill) + 1;
    const sails = new MeshBuilder();
    // The sails are drawn facing the viewer, so they turn in that plane.
    liftDrawing(drawn, {
      recording,
      paintOf,
      into: () => ({ mesh: sails, part: millPart }),
      facingViewer: { x, y },
    });

    const alone = (art: JSX.Element, centre: Point3): MeshData => {
      const mesh = new MeshBuilder();
      liftDrawing(
        parse(renderToStaticMarkup(<svg className="city-map">{art}</svg>))
          .firstElementChild!,
        { recording, paintOf, into: () => ({ mesh, part: 0 }) },
      );
      return about(mesh.build(), centre);
    };
    const each = <T,>(make: (facing: Facing) => T) =>
      Object.fromEntries(FACINGS.map((f) => [f, make(f)])) as Record<Facing, T>;

    return {
      city: markInTheWay(city.build(), inTheWayOf(AWS_GROUND), [
        ...SCRUB_CLEAR.map((thing) => ({ thing, at: thing.tile })),
        ...POLES.map((thing) => ({ thing, at: thing })),
      ]),
      casters: casters.build(),
      sails: sails.build(),
      hub: { ...hub },
      cars: each((facing) =>
        LOOK_IDS.map((look) =>
          alone(<VehicleArt facing={facing} look={look} />, {
            u: VEHICLE_ORIGIN.col,
            v: VEHICLE_ORIGIN.row,
            z: 0,
          }),
        ),
      ),
      robot: each((facing) =>
        alone(<CourierRobot facing={facing} />, { u: 0.5, v: 0.5, z: 0 }),
      ),
      lamps: LAMPS.map(({ at }) => ({ col: at.col, row: at.row })),
      partIds,
      firstPart: 1,
    };
  } finally {
    stopRecording();
  }
};
