import type { TileRect } from "@/data/cityGrid";
import type { Plot, Workshop } from "@/scene/CityScene";
import { IN_THE_WAY } from "@/scene/modelFormat";
import type { Unpacked } from "@/scene/unpack";
import type { TownBuilding } from "@/towns/town";
import { blockShapes } from "./blocks";
import type { Block } from "./far";

// Stands the second city up in the running 3D scene, with the scene's own
// tools (`CityScene.workshop`). It is loaded with the second city, so nobody
// else pays for it, and imports nothing of Three.js but its types.

type Blocks = ReturnType<Workshop["place"]>;

const FADE = 400; // ms
// How deep the eye sees, in tiles, to take in both cities at once.
const DEEP = 1000;

// Resolves with the time of the next frame.
const nextFrame = () =>
  new Promise<number>((resolve) => requestAnimationFrame(resolve));

// Shows a city as plain blocks, until it is there itself.
export const showSkyline = (
  bench: Workshop,
  blocks: readonly Block[],
): Blocks => {
  const { home, shape, place, request } = bench;
  // See-through from the start, so that fading needs no new shader.
  const paint = home.paint.clone();
  paint.onBeforeCompile = home.paint.onBeforeCompile;
  paint.transparent = true;
  const mesh = place(shape(blockShapes(blocks)), paint);
  request();
  return mesh;
};

// Clears the ground a city will stand on, and has the highway's cars slow
// down there.
export const makeRoomFor = (
  { home, highway, eye, request }: Workshop,
  { col, cols }: TileRect,
) => {
  const { geometry } = home.city;
  const part = geometry.attributes.part.array;
  const index = geometry.index!;
  // Kept in the same array, which the graphics chip already has room for.
  let kept = 0;
  for (let i = 0; i < index.array.length; i += 3) {
    const corners = [0, 1, 2].map((k) => index.array[i + k]);
    if (corners.some((corner) => part[corner] === IN_THE_WAY)) continue;
    corners.forEach((corner) => (index.array[kept++] = corner));
  }
  index.needsUpdate = true;
  geometry.setDrawRange(0, kept);
  eye.far = DEEP;
  highway.towns = [...highway.towns, { from: col, to: col + cols }];
  request();
};

// Adds a city to the scene a part a frame, so that no frame has to wait for
// all of it, then takes its blocks away. Resolves with whether it is there:
// the scene may end on the way.
export const addTown = async (
  bench: Workshop,
  {
    ground,
    buildings,
  }: {
    readonly ground: TileRect;
    readonly buildings: readonly Pick<
      TownBuilding,
      "id" | "tile" | "footprint"
    >[];
  },
  { city, casters, edges, outlines, lamps, partIds, firstPart }: Unpacked,
  blocks: Blocks,
  atOnce: boolean,
): Promise<boolean> => {
  const { shape, over, request } = bench;
  if (over()) return false;
  const town = bench.raiseTown(shape(city), shape(casters), ground);
  request();
  for (const next of [
    () => town.shadeIn(),
    () => bench.lightLamps(lamps),
    () => bench.lineRound(town, edges),
  ]) {
    await nextFrame();
    if (over()) return false;
    next();
    request();
  }

  const parts = new Map(partIds.map((id, i) => [id, firstPart + i]));
  buildings.forEach(({ id, tile, footprint }) => {
    const plot: Plot = { part: parts.get(id)!, tile, footprint };
    bench.plots.set(id, plot);
    bench.outlines.set(id, outlines.get(id)!);
  });

  const { material } = blocks;
  if (!atOnce && !Array.isArray(material)) {
    const start = await nextFrame();
    let gone = 0;
    while (gone < 1) {
      gone = ((await nextFrame()) - start) / FADE;
      if (over()) return false;
      material.opacity = Math.max(0, 1 - gone);
      request();
    }
  }
  blocks.removeFromParent();
  blocks.geometry.dispose();
  [material].flat().forEach((paint) => paint.dispose());
  request();
  return true;
};
