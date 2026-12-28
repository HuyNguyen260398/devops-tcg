import { footprintCorners } from "@/lib/iso";
import { CITY_SIZE } from "@/data/cityGrid";
import { frameOf } from "../kit";

// The whole world as one plot, so props are drawn in world tiles.
export const world = frameOf(
  footprintCorners({ col: 0, row: 0 }, CITY_SIZE),
  CITY_SIZE,
);
