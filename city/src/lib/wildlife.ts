import { CITY_SIZE } from "@/data/cityGrid";
import type { TilePoint } from "./iso";
import { HIGHWAY_ROW, HIGHWAY_WIDTH, LANDFORMS, SCRUB } from "./outskirts";

// Wildlife habitats out in the desert: a watering hole, a prairie dog town,
// a stand of saguaros with a hawk's nest, and a coyote den. Pure data:
// art/town/Wildlife.tsx draws them. Scenery only, like the rest of the
// desert.

export type HabitatKind = "oasis" | "prairie" | "saguaro" | "den";

export interface Habitat {
  readonly kind: HabitatKind;
  readonly name: string;
  readonly centre: TilePoint;
  // How far from its centre it reaches, in tiles.
  readonly radius: number;
}

export const HABITATS: readonly Habitat[] = [
  {
    kind: "oasis",
    name: "Watering hole",
    centre: { col: 12, row: -11 },
    radius: 4,
  },
  {
    kind: "prairie",
    name: "Prairie dog town",
    centre: { col: -3, row: 42 },
    radius: 3.5,
  },
  {
    kind: "saguaro",
    name: "Saguaro stand",
    centre: { col: 52, row: -5 },
    radius: 4,
  },
  { kind: "den", name: "Coyote den", centre: { col: 27, row: 39 }, radius: 3 },
];

// Whether a habitat stands nearer the viewer than the city.
export const inFront = ({ centre: { col, row } }: Habitat) =>
  col >= CITY_SIZE.cols || row >= CITY_SIZE.rows;

const outside = ({ col, row }: TilePoint) =>
  Math.max(0, -col, col - CITY_SIZE.cols, -row, row - CITY_SIZE.rows);

const reachOf = (base: readonly TilePoint[], centre: TilePoint) =>
  Math.max(
    ...base.map((b) => Math.hypot(b.col - centre.col, b.row - centre.row)),
  );

// What a habitat must keep clear of: the city, the highway and the rocks.
export const clashes = (h: Habitat): string[] => {
  const out: string[] = [];
  if (outside(h.centre) - h.radius < 3) out.push("city");
  const across = Math.max(
    HIGHWAY_ROW - h.centre.row,
    h.centre.row - (HIGHWAY_ROW + HIGHWAY_WIDTH),
  );
  const inTown = h.centre.col > 0 && h.centre.col < CITY_SIZE.cols;
  if (!inTown && across - h.radius < 2) out.push("highway");
  LANDFORMS.forEach((f, i) => {
    const gap =
      Math.hypot(f.centre.col - h.centre.col, f.centre.row - h.centre.row) -
      reachOf(f.base, f.centre) -
      h.radius;
    if (gap < 2) out.push(`landform ${i}`);
  });
  return out;
};

// The habitats' own ground, which the scattered scrub keeps off.
export const onHabitat = (tile: TilePoint) =>
  HABITATS.some(
    (h) =>
      Math.hypot(h.centre.col - tile.col, h.centre.row - tile.row) <
      h.radius + 0.5,
  );

export const SCRUB_CLEAR = SCRUB.filter((s) => !onHabitat(s.tile));
