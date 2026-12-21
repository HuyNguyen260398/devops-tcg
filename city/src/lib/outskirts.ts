import { CITY_SIZE, ROW_LANES, ROW_LANE_AT } from "@/data/cityGrid";
import { tileKey } from "./roads";

// The desert round the city: one highway that comes in from the north-west,
// runs through town as one of its streets and leaves to the south-east.
// Pure data: art/town/Outskirts.tsx draws it. None of it is walkable.

// The city street the highway becomes: the two-lane road along the Town
// Square's north-east side.
const HIGHWAY_LANE = 3;
export const HIGHWAY_ROW = ROW_LANE_AT[HIGHWAY_LANE];
export const HIGHWAY_WIDTH = ROW_LANES[HIGHWAY_LANE];
// How far it runs past the ring avenue before it is lost from view.
export const HIGHWAY_REACH = 400;

export interface Stretch {
  readonly from: number;
  readonly to: number;
}
// The highway's two stretches, in columns: into town and out of it.
export const HIGHWAY: readonly Stretch[] = [
  { from: -HIGHWAY_REACH, to: 0 },
  { from: CITY_SIZE.cols, to: CITY_SIZE.cols + HIGHWAY_REACH },
];

// Where the highway meets the ring avenue, so its sidewalk opens there.
export const EXITS: ReadonlySet<string> = new Set(
  Array.from({ length: HIGHWAY_WIDTH }, (_, i) => [
    { col: -1, row: HIGHWAY_ROW + i },
    { col: CITY_SIZE.cols, row: HIGHWAY_ROW + i },
  ])
    .flat()
    .map(tileKey),
);
