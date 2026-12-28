import type { TileRect } from "@/data/cityGrid";
import type { TilePoint } from "@/lib/iso";
import { standUp, type SceneArrays } from "./arrays";
import { EDGE_FLOOR, edgesOf } from "./edges";
import { decodeModel } from "./modelFormat";
import { outlinesOf } from "./outlines";

// Everything about the second city's model that takes time, done in a worker
// so that the first city keeps moving meanwhile. Nothing here may import
// Three.js: the worker would carry a copy of it.

export interface Unpacked {
  readonly city: SceneArrays;
  readonly casters: SceneArrays;
  // The lines to draw round its shapes, as pairs of the city's corners.
  readonly edges: Uint32Array;
  // Each building's shape on the map, by id.
  readonly outlines: ReadonlyMap<string, string>;
  readonly lamps: readonly TilePoint[];
  readonly partIds: readonly string[];
  readonly firstPart: number;
}

export const unpack = (
  bytes: Uint8Array,
  { col, row, cols, rows }: TileRect,
): Unpacked => {
  const model = decodeModel(bytes);
  const { lamps, partIds, firstPart } = model;
  const city = standUp(model.city);
  const work = edgesOf(
    city,
    (x, y, z) =>
      y > EDGE_FLOOR && x > col && x < col + cols && z > row && z < row + rows,
  );
  let edges = work.next();
  while (!edges.done) edges = work.next();
  const shapes = outlinesOf(model.city, partIds.length, firstPart);
  return {
    city,
    casters: standUp(model.casters),
    edges: edges.value,
    outlines: new Map(partIds.map((id, i) => [id, shapes[i]])),
    lamps,
    partIds,
    firstPart,
  };
};

// What to hand over to the page rather than copy.
export const buffersOf = ({
  city,
  casters,
  edges,
}: Unpacked): ArrayBuffer[] => [
  ...new Set(
    [...Object.values(city), ...Object.values(casters), edges].map(
      (array) => array.buffer as ArrayBuffer,
    ),
  ),
];

export type Answer =
  | { readonly city: Unpacked; readonly error?: undefined }
  | { readonly error: string };

// `signal` is for when nobody waits for it any more.
export const unpackAws = (signal: AbortSignal): Promise<Unpacked> =>
  new Promise((resolve, reject) => {
    const unwanted = "no longer wanted";
    if (signal.aborted) throw new Error(unwanted);
    const worker = new Worker(
      /* webpackChunkName: "town-aws-worker" */
      new URL("./unpack.worker.ts", import.meta.url),
    );
    const fail = (why: string) => {
      worker.terminate();
      reject(new Error(`the new city's model: ${why}`));
    };
    signal.addEventListener("abort", () => fail(unwanted), { once: true });
    worker.onmessage = ({ data }: MessageEvent<Answer>) => {
      if (data.error !== undefined) {
        fail(data.error);
        return;
      }
      worker.terminate();
      resolve(data.city);
    };
    worker.onerror = ({ message }) => fail(message || "it did not start");
  });
