import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadModel } from "./loadModel";
import {
  BadModelError,
  encodeModel,
  type CityModel,
  type MeshData,
} from "./modelFormat";

const mesh: MeshData = {
  positions: new Float32Array(9),
  normals: new Int8Array(9),
  colours: new Uint8Array(9),
  materials: new Uint8Array(3),
  parts: new Uint16Array(3),
  index: new Uint32Array([0, 1, 2]),
};
const each = <T>(value: T) => ({ se: value, sw: value, nw: value, ne: value });
const model: CityModel = {
  city: mesh,
  casters: mesh,
  sails: mesh,
  hub: { u: 1, v: 2, z: 3 },
  cars: each([mesh]),
  robot: each(mesh),
  lamps: [],
  partIds: ["dns"],
  firstPart: 1,
};

const answer = (body: Uint8Array | null, status = 200) =>
  vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(new Response(body as BodyInit | null, { status }));

afterEach(() => vi.restoreAllMocks());

describe("fetching the city model", () => {
  it("unzips and unpacks it", async () => {
    const fetched = answer(gzipSync(encodeModel(model)));
    const { partIds, hub } = await loadModel();
    expect(partIds).toEqual(["dns"]);
    expect(hub).toEqual(model.hub);
    expect(String(fetched.mock.calls[0][0])).toMatch(/city.*\.model$/);
  });

  it("fails on a missing file, and on one that is not a model", async () => {
    answer(null, 404);
    await expect(loadModel()).rejects.toThrow(/404/);
    answer(gzipSync(Buffer.from("<html>not found</html>")));
    await expect(loadModel()).rejects.toThrow(BadModelError);
    answer(encodeModel(model));
    await expect(loadModel()).rejects.toThrow();
  });
});
