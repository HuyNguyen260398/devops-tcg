import type { ComponentType } from "react";
import type { WorldBuilding } from "@/lib/world";

export interface ArtProps {
  readonly building: WorldBuilding;
}

// What a building looks like. The interactive wrapper around it (name,
// keyboard, selection ring, label) is BuildingShell's, never the art's.
export interface ArtEntry {
  readonly Art: ComponentType<ArtProps>;
  // How far the drawing rises above the plot's highest ground corner, in
  // screen pixels, so the label can sit clear of the roof.
  readonly top: (building: WorldBuilding) => number;
}
