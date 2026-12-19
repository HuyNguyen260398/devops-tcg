import { footprintCorners } from "@/lib/iso";
import { WORLD_SIZE } from "@/lib/world";
import { frameOf } from "../kit";

// The whole world as one plot, so props are drawn in world tiles.
export const world = frameOf(
  footprintCorners({ col: 0, row: 0 }, WORLD_SIZE),
  WORLD_SIZE,
);
