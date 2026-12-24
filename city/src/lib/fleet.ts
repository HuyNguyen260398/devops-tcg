import type { TilePoint } from "./iso";
import type { Facing } from "./walk";

// The kinds of vehicle on the roads, and how much road each one takes. Pure:
// art/town/Vehicle.tsx draws them, traffic.ts and highway.ts drive them.

export type VehicleKind =
  | "car"
  | "taxi"
  | "van"
  | "bus"
  | "fire-engine"
  | "pickup"
  | "camper"
  | "truck";

export interface Body {
  // In tiles, nose to tail and side to side.
  readonly length: number;
  readonly width: number;
}

// A vehicle turns a corner at once, about its centre. On an outer lane more
// than a tile of it would swing over the kerb, so the bus and the fire
// engine keep to the inner lanes, and the truck and camper to the highway.
export const BODY: Readonly<Record<VehicleKind, Body>> = {
  car: { length: 0.92, width: 0.46 },
  taxi: { length: 0.92, width: 0.46 },
  van: { length: 0.98, width: 0.48 },
  bus: { length: 1.4, width: 0.5 },
  "fire-engine": { length: 1.3, width: 0.5 },
  pickup: { length: 0.98, width: 0.46 },
  camper: { length: 1.16, width: 0.5 },
  truck: { length: 1.8, width: 0.5 },
};

export type Look =
  | { readonly kind: "car"; readonly tone: 0 | 1 | 2 | 3 }
  | { readonly kind: Exclude<VehicleKind, "car"> };

// Every vehicle that is drawn, by name. The 3D model holds them in this order.
export const LOOKS = {
  "red-car": { kind: "car", tone: 0 },
  "blue-car": { kind: "car", tone: 1 },
  "amber-car": { kind: "car", tone: 2 },
  "teal-car": { kind: "car", tone: 3 },
  taxi: { kind: "taxi" },
  van: { kind: "van" },
  bus: { kind: "bus" },
  "fire-engine": { kind: "fire-engine" },
  pickup: { kind: "pickup" },
  camper: { kind: "camper" },
  truck: { kind: "truck" },
} as const satisfies Record<string, Look>;

export type LookId = keyof typeof LOOKS;
export const LOOK_IDS = Object.keys(LOOKS) as LookId[];

export const bodyOf = (look: LookId): Body => BODY[LOOKS[look].kind];

export interface Placed {
  readonly at: TilePoint;
  readonly facing: Facing;
  readonly look: LookId;
}

// How far a vehicle reaches from its centre along the columns and the rows.
export const reachOf = ({ facing, look }: Omit<Placed, "at">): TilePoint => {
  const { length, width } = bodyOf(look);
  return facing === "se" || facing === "nw"
    ? { col: length / 2, row: width / 2 }
    : { col: width / 2, row: length / 2 };
};

// The space between two vehicles, in tiles: below zero, they overlap.
export const clearance = (a: Placed, b: Placed): number => {
  const [p, q] = [reachOf(a), reachOf(b)];
  return Math.max(
    Math.abs(a.at.col - b.at.col) - p.col - q.col,
    Math.abs(a.at.row - b.at.row) - p.row - q.row,
  );
};
