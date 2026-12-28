import { describe, expect, it } from "vitest";
import {
  BadModelError,
  EMPTY_MESH,
  IN_THE_WAY,
  decodeModel,
  encodeModel,
  type CityModel,
  type MeshData,
} from "./modelFormat";

const mesh = (
  corners: readonly (readonly [number, number, number])[],
  overrides: Partial<MeshData> = {},
): MeshData => ({
  positions: new Float32Array(corners.flat()),
  normals: new Int8Array(corners.flatMap(() => [0, 0, 127])),
  colours: new Uint8Array(corners.flatMap((_, i) => [i, 200, 255 - i])),
  materials: new Uint8Array(corners.map((_, i) => i % 4)),
  parts: new Uint16Array(corners.map((_, i) => i)),
  index: new Uint32Array(corners.map((_, i) => i)),
  ...overrides,
});

const triangle = mesh([
  [0, 0, 0],
  [1, 0, 0.5],
  [0, 1, 2],
]);
const city = mesh(
  [
    [18.123, 16.456, 3.789],
    [-60, 0, 0],
    [60, -59.9, 0],
    [430, 12, 0],
    [-400, 12, 0],
    [0, 0, 0],
  ],
  { normals: new Int8Array([...Array(18).keys()].map((i) => i * 14 - 119)) },
);
const model: CityModel = {
  city,
  casters: triangle,
  sails: triangle,
  hub: { u: 4.5, v: 3.25, z: 2 },
  cars: {
    se: [triangle, city],
    sw: [triangle, triangle],
    nw: [triangle, triangle],
    ne: [triangle, triangle],
  },
  robot: { se: triangle, sw: city, nw: triangle, ne: triangle },
  lamps: [
    { col: 3.5, row: 7.25 },
    { col: 20, row: 1 },
  ],
  partIds: ["dns", "cdn"],
  firstPart: 1,
};

// A decoded mesh as triangles, since packing may share vertices.
const corners = (m: MeshData) =>
  [...m.index].map((i) => ({
    at: [...m.positions.slice(i * 3, i * 3 + 3)],
    normal: [...m.normals.slice(i * 3, i * 3 + 3)],
    rest: [...m.colours.slice(i * 3, i * 3 + 3), m.materials[i], m.parts[i]],
  }));

describe("the packed city model", () => {
  it("leaves out the normals of flat faces, and works them out again", () => {
    // A roof slope, its normal in the scene's proportions.
    const slope = (normal: number[]) =>
      mesh(
        [
          [0, 0, 1],
          [0, 1, 0],
          [1, 1, 0],
        ],
        { normals: new Int8Array([...normal, ...normal, ...normal]) },
      );
    const facing = [0, 80, 98];
    const pack = (normal: number[]) =>
      encodeModel({ ...model, sails: slope(normal) });
    const back = decodeModel(pack(facing)).sails;
    corners(back).forEach(({ normal }) =>
      normal.forEach((n, k) =>
        expect(Math.abs(n - facing[k])).toBeLessThanOrEqual(4),
      ),
    );
    // A round thing's normal is its own, and is kept.
    const round = decodeModel(pack([0, 126, 0])).sails;
    expect(corners(round)[0].normal).toEqual([0, 126, 0]);
    const zeros = (bytes: Uint8Array) => bytes.filter((b) => b === 0).length;
    expect(zeros(pack(facing))).toBeGreaterThan(zeros(pack([0, 126, 0])));
  });

  it("comes back as it went in, to a 512th of a tile", () => {
    const back = decodeModel(encodeModel(model));
    const [was, is] = [corners(model.city), corners(back.city)];
    expect(is).toHaveLength(was.length);
    was.forEach((corner, i) => {
      expect(is[i].rest).toEqual(corner.rest);
      corner.at.forEach((n, k) =>
        expect(Math.abs(is[i].at[k] - n)).toBeLessThanOrEqual(1 / 512),
      );
      corner.normal.forEach((n, k) =>
        expect(Math.abs(is[i].normal[k] - n)).toBeLessThanOrEqual(2),
      );
    });
    expect(back.hub).toEqual(model.hub);
    expect(back.lamps).toEqual(model.lamps);
    expect(back.partIds).toEqual(model.partIds);
    expect(corners(back.cars.se[1])).toEqual(corners(back.city));
    expect(corners(back.robot.sw)).toEqual(corners(back.city));
    expect(back.cars.ne).toHaveLength(2);
  });

  it("stores a corner that two triangles share once", () => {
    const twice = { ...triangle, index: new Uint32Array([0, 1, 2, 2, 1, 0]) };
    const loose = mesh(
      [
        [0, 0, 0],
        [1, 0, 0],
        [0, 1, 0],
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, 0],
      ],
      {
        colours: new Uint8Array(18),
        materials: new Uint8Array(6),
        parts: new Uint16Array(6),
      },
    );
    const back = decodeModel(
      encodeModel({ ...model, city: loose, casters: twice }),
    );
    expect(back.city.positions).toHaveLength(9);
    expect([...back.city.index]).toEqual([0, 1, 2, 2, 1, 0]);
    expect([...back.casters.index]).toEqual([0, 1, 2, 2, 1, 0]);
  });

  it("holds a city with many buildings and nothing that moves", () => {
    const many = {
      ...triangle,
      parts: new Uint16Array([0, 300, IN_THE_WAY]),
    };
    const none = { se: [], sw: [], nw: [], ne: [] };
    const still = {
      se: EMPTY_MESH,
      sw: EMPTY_MESH,
      nw: EMPTY_MESH,
      ne: EMPTY_MESH,
    };
    const back = decodeModel(
      encodeModel({
        ...model,
        city: many,
        sails: EMPTY_MESH,
        cars: none,
        robot: still,
        firstPart: 1000,
      }),
    );
    expect([...back.city.parts]).toEqual([0, 300, 65535]);
    expect(back.firstPart).toBe(1000);
    expect(back.sails).toEqual(EMPTY_MESH);
    expect(back.cars.se).toEqual([]);
    expect(back.robot.ne).toEqual(EMPTY_MESH);
  });

  it("refuses a file from before cities had so many buildings", () => {
    const old = encodeModel(model);
    old[4] = 2;
    expect(() => decodeModel(old)).toThrow(BadModelError);
  });

  it("packs the same bytes every time", () => {
    expect(encodeModel(model)).toEqual(encodeModel(model));
  });

  it("refuses a damaged file", () => {
    const bytes = encodeModel(model);
    const wrongVersion = bytes.slice();
    wrongVersion[4] = 99;
    const notOurs = bytes.slice();
    notOurs[0] = 0;
    for (const bad of [
      new Uint8Array(),
      bytes.slice(0, 3),
      bytes.slice(0, Math.floor(bytes.length / 2)),
      bytes.slice(0, -1),
      wrongVersion,
      notOurs,
    ]) {
      expect(() => decodeModel(bad)).toThrow(BadModelError);
    }
  });
});
