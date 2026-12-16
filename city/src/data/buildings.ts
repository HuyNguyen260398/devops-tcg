// The building shapes the grey-box city can draw. Each district's art (Phase
// 4) replaces a kind's drawing, not its footprint, so a placement never has to
// change when the art arrives.
export const BUILDING_KINDS = [
  "house",
  "hall",
  "tower",
  "gate",
  "dome",
  "warehouse",
  "stall",
  "roundhouse",
  "boat",
] as const;

export type BuildingKind = (typeof BUILDING_KINDS)[number];

export interface BuildingShape {
  // Wall height in screen pixels, before the roof.
  readonly height: number;
  readonly roof: "flat" | "gable" | "pyramid" | "dome" | "canopy" | "cone";
}

export const BUILDING_SHAPES: Readonly<Record<BuildingKind, BuildingShape>> = {
  house: { height: 26, roof: "gable" },
  hall: { height: 22, roof: "flat" },
  tower: { height: 58, roof: "pyramid" },
  gate: { height: 36, roof: "flat" },
  dome: { height: 22, roof: "dome" },
  warehouse: { height: 42, roof: "gable" },
  stall: { height: 12, roof: "canopy" },
  roundhouse: { height: 24, roof: "cone" },
  boat: { height: 6, roof: "flat" },
};
