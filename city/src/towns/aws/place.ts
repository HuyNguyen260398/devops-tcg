import type { TileRect } from "@/data/cityGrid";
import type { TilePoint } from "@/lib/iso";

// Where the second city stands, in world tiles, 28 tiles down the highway
// from DevOps City. The highway is its rows 10 and 11.

// What the city is called on screen. The code calls it `aws`.
export const AWS_NAME = "Cloud City";
export const AWS_TAGLINE = "a guide to AWS services";
export const AWS_GROUND: TileRect = { col: 72, row: -8, cols: 68, rows: 44 };
export const CENTRAL_PARK: TileRect = { col: 98, row: 12, cols: 16, rows: 4 };
// Where the robot starts: the park's front gate, before the fountain.
export const AWS_SPAWN: TilePoint = { col: 106, row: 15 };
