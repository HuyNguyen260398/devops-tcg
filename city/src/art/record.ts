import type { ScreenPoint } from "@/lib/iso";
import type { FacePlace, Point3 } from "./kit";

// Remembers the 3D behind the 2D art. The kit works everything out in 3D and
// then projects it to the screen; while a recording runs, every projected
// point, block and round shape is kept, so the model exporter
// (scripts/model) can lift the finished drawing back into 3D. The site never
// starts one: `recorder` stays null there and the kit's numbers are untouched.
//
// All places are in world tiles: `u` is a column, `v` a row, `z` a height in
// tile heights.

interface At {
  readonly u: number;
  readonly v: number;
  readonly z: number;
}

export type BlockSolid = At & {
  readonly w: number;
  readonly d: number;
  readonly h: number;
} & (
    | { readonly kind: "box" }
    | {
        readonly kind: "gable";
        readonly rise: number;
        readonly axis: "u" | "v";
      }
    | { readonly kind: "hip"; readonly rise: number }
  );

export type RoundSolid = At & { readonly r: number } & (
    | { readonly kind: "cone"; readonly top: number; readonly h: number }
    | { readonly kind: "disc" }
    | { readonly kind: "ball" }
    | { readonly kind: "dome"; readonly rise: number }
  );

export interface Recording {
  // The 3D place of a point the kit projected, or null for any other point.
  pointAt(x: number, y: number): Point3 | null;
  readonly solids: readonly BlockSolid[];
  // The round shape or the opening a path was drawn for.
  roundFor(d: string): RoundSolid | null;
  openingFor(d: string): FacePlace | null;
}

interface Recorder {
  point(at: ScreenPoint, place: Point3): ScreenPoint;
  block(solid: BlockSolid): void;
  round(d: string, solid: RoundSolid): void;
  opening(d: string, place: FacePlace): void;
}

// A point's x is rounded to a thousandth of a pixel and carries its number in
// the digits far below that, which survive being printed in a path. The
// numbers run round after ID_COUNT, so a match also checks the position.
const ID_UNIT = 1e-9;
const ID_COUNT = 90_000;
const NEAR = 2e-3;
// A slab thinner than this casts no shadow worth having.
const MIN_BLOCK_HEIGHT = 0.02;

const rounded = (n: number) => Math.round(n * 1000) / 1000;

export let recorder: Recorder | null = null;

export const startRecording = (): Recording => {
  const points: { readonly at: ScreenPoint; readonly place: Point3 }[] = [];
  const blocks = new Map<string, BlockSolid>();
  const solids: BlockSolid[] = [];
  const rounds = new Map<string, RoundSolid>();
  const openings = new Map<string, FacePlace>();

  recorder = {
    point: ({ x, y }, place) => {
      const at = { x: rounded(x), y: rounded(y) };
      const id = (points.length % ID_COUNT) + 1;
      points.push({ at, place });
      return { x: at.x + id * ID_UNIT, y: at.y };
    },
    block: (solid) => {
      const key = JSON.stringify(solid);
      if (solid.h > MIN_BLOCK_HEIGHT && !blocks.has(key)) {
        blocks.set(key, solid);
        solids.push(solid);
      }
    },
    round: (d, solid) => void rounds.set(d, solid),
    opening: (d, place) => void openings.set(d, place),
  };

  return {
    solids,
    pointAt: (x, y) => {
      const id = Math.round((x - rounded(x)) / ID_UNIT);
      if (id < 1) {
        return null;
      }
      for (let i = id - 1; i < points.length; i += ID_COUNT) {
        const { at, place } = points[i];
        if (Math.abs(at.x - x) < NEAR && Math.abs(at.y - y) < NEAR) {
          return place;
        }
      }
      return null;
    },
    roundFor: (d) => rounds.get(d) ?? null,
    openingFor: (d) => openings.get(d) ?? null,
  };
};

export const stopRecording = (): void => {
  recorder = null;
};
