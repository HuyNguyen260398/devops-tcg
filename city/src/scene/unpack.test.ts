import { afterEach, describe, expect, it, vi } from "vitest";
import { EMPTY_MESH, encodeModel, type MeshData } from "./modelFormat";
import { buffersOf, unpack, unpackAws } from "./unpack";

const ground = { col: 72, row: -8, cols: 68, rows: 44 };
const FIRST = 1000;
const IDS = Array.from({ length: 282 }, (_, i) => `aws/service-${i}`);

// A standing triangle for every building, a tile apart.
const mesh: MeshData = {
  positions: Float32Array.from(
    IDS.flatMap((_, i) => {
      const [u, v] = [74 + (i % 60), -4 + Math.floor(i / 60)];
      return [u, v, 0, u + 0.5, v, 0, u, v, 1];
    }),
  ),
  normals: Int8Array.from(IDS.flatMap(() => [0, 127, 0, 0, 127, 0, 0, 127, 0])),
  colours: new Uint8Array(282 * 9).fill(200),
  materials: new Uint8Array(282 * 3),
  parts: Uint16Array.from(
    IDS.flatMap((_, i) => [FIRST + i, FIRST + i, FIRST + i]),
  ),
  index: Uint32Array.from({ length: 282 * 3 }, (_, i) => i),
};
const each = <T>(value: T) => ({ se: value, sw: value, nw: value, ne: value });
const bytes = encodeModel({
  city: mesh,
  // As it is sent: its buildings have all their walls.
  casters: EMPTY_MESH,
  sails: EMPTY_MESH,
  hub: { u: 0, v: 0, z: 0 },
  cars: each([]),
  robot: each(EMPTY_MESH),
  lamps: [{ col: 80, row: 3 }],
  partIds: IDS,
  firstPart: FIRST,
});

describe("unpacking the second city", () => {
  const city = unpack(bytes, ground);

  it("finds every building's outline", () => {
    expect([...city.outlines.keys()]).toEqual(IDS);
    city.outlines.forEach((outline) => expect(outline).not.toBe(""));
    expect(city.partIds).toEqual(IDS);
    expect(city.firstPart).toBe(FIRST);
    expect(city.lamps).toEqual([{ col: 80, row: 3 }]);
  });

  it("finds its edges, all on its own corners", () => {
    expect(city.edges.length).toBeGreaterThan(282);
    const corners = city.city.position.length / 3;
    expect(city.edges.every((corner) => corner < corners)).toBe(true);
  });

  it("hands every buffer over once, and copies none", () => {
    const handed = buffersOf(city);
    expect(new Set(handed).size).toBe(handed.length);
    const arrays = [city.city, city.casters].flatMap((mesh) =>
      Object.values(mesh),
    );
    [...arrays, city.edges].forEach(({ buffer }) =>
      expect(handed).toContain(buffer),
    );
  });
});

describe("asking the worker", () => {
  const { signal } = new AbortController();
  afterEach(() => vi.unstubAllGlobals());
  const workerThat = (act: (worker: Worker) => void) => {
    const terminate = vi.fn();
    vi.stubGlobal(
      "Worker",
      class {
        onmessage = null;
        onerror = null;
        terminate = terminate;
        constructor() {
          setTimeout(() => act(this as unknown as Worker));
        }
      },
    );
    return terminate;
  };

  it("resolves with what it sends, and lets it go", async () => {
    const terminate = workerThat((worker) =>
      worker.onmessage?.({ data: { city: "here" } } as MessageEvent),
    );
    await expect(unpackAws(signal)).resolves.toBe("here");
    expect(terminate).toHaveBeenCalled();
  });

  it("rejects when the worker says why it could not", async () => {
    workerThat((worker) =>
      worker.onmessage?.({ data: { error: "answered 503" } } as MessageEvent),
    );
    await expect(unpackAws(signal)).rejects.toThrow("answered 503");
  });

  it("lets it go when nobody waits for it any more", async () => {
    const terminate = workerThat(() => {});
    const stop = new AbortController();
    const parts = unpackAws(stop.signal);
    stop.abort();
    await expect(parts).rejects.toThrow("no longer wanted");
    expect(terminate).toHaveBeenCalledTimes(1);
    await expect(unpackAws(stop.signal)).rejects.toThrow("no longer wanted");
  });

  it("rejects when the worker never starts", async () => {
    const terminate = workerThat((worker) =>
      worker.onerror?.({ message: "blocked" } as ErrorEvent),
    );
    await expect(unpackAws(signal)).rejects.toThrow("blocked");
    expect(terminate).toHaveBeenCalled();
  });
});
