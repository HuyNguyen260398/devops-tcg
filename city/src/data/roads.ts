import type { Footprint, TilePoint } from "@/lib/iso";
import type { DistrictId } from "./districts";

// The city's roads, in world tiles on the same grid as the buildings. Data
// only: lib/roads.ts turns it into the walkable grid, and roads.test.ts is the
// contract that every building can be reached from every other.

export interface TileRect extends TilePoint, Footprint {}

// Two-tile avenues: a ring round the world's margin, and the streets that run
// through every gap between districts. Row and column ranges come from
// districts.ts: the upper band ends at row 14, the lower band starts at 18.
export const AVENUES: readonly TileRect[] = [
  // The ring.
  { col: 0, row: 0, cols: 46, rows: 2 },
  { col: 0, row: 28, cols: 46, rows: 2 },
  { col: 0, row: 2, cols: 2, rows: 26 },
  { col: 44, row: 2, cols: 2, rows: 26 },
  // Between the bands, under Castle Town's front edge.
  { col: 2, row: 15, cols: 42, rows: 2 },
  // Between Relay and Medina, on down between Quay and Harbour.
  { col: 12, row: 2, cols: 2, rows: 26 },
  // Between Medina and Castle Town, down to the middle avenue.
  { col: 28, row: 2, cols: 2, rows: 13 },
  // Between Harbour and the Village, down to the lower avenue.
  { col: 25, row: 17, cols: 2, rows: 8 },
  // Under Harbour and the Village, into the Town Square.
  { col: 14, row: 25, cols: 22, rows: 2 },
];

// Where every avenue meets, and where the avatar starts: the open ground past
// Round House Village and under Castle Town. It holds no concept.
export const TOWN_SQUARE: TileRect = { col: 36, row: 18, cols: 8, rows: 10 };

export const SPAWN: TilePoint = { col: 39, row: 22 };

// Inside a district, every building stands on a 2x2 plot in a 3x3 cell, so a
// one-tile lane runs round every plot at district offsets 0, 3, 6, 9 and 12.
// Those lanes are the district's streets.
export const LANE_EVERY = 3;

// Tiles a district's own ground keeps off the streets (district-local):
// the harbour's bay, and the quay's canal, which streets cross only at the
// bridges listed below.
export const NOT_STREET: Readonly<Partial<Record<DistrictId, TileRect[]>>> = {
  harbour: [{ col: 7, row: 0, cols: 3, rows: 4 }],
  quay: [{ col: 0, row: 3, cols: 10, rows: 1 }],
};

// Canal crossings (district-local tiles). Quay's first bridge was drawn in
// Phase 4; the others are added where a lane meets the canal.
export const BRIDGES: Readonly<Partial<Record<DistrictId, TilePoint[]>>> = {
  quay: [
    { col: 0, row: 3 },
    { col: 3, row: 3 },
    { col: 6, row: 3 },
    { col: 9, row: 3 },
  ],
};

// Districts with a wall or moat along their two back edges (the edges at
// their origin's column and row). A street may not cross those edges.
export const WALLED: readonly DistrictId[] = ["medina", "castle"];

// How far a district's edge lane may run on across open ground to meet an
// avenue. Longer gaps are a layout mistake, and the contract catches them.
export const MAX_CONNECTOR = 4;
