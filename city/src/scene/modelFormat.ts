import type { Point3 } from "@/art/kit";
import type { TilePoint } from "@/lib/iso";
import type { Facing } from "@/lib/walk";
import { Z_SCALE } from "./pose";

// The 3D city as bytes. The exporter packs it at build time and the page
// unpacks it, so both ends live here. The layout is made to gzip well: each
// kind of number is stored together, positions as steps from the last one.

export const PLAIN = 0;
export const WATER = 1;
export const LAMP = 2;
export const WINDOW = 3;
export type Material =
  typeof PLAIN | typeof WATER | typeof LAMP | typeof WINDOW;

export interface MeshData {
  // Three numbers a corner: column, row and height in tiles.
  readonly positions: Float32Array;
  // The same axes, 127 long.
  readonly normals: Int8Array;
  readonly colours: Uint8Array;
  readonly materials: Uint8Array;
  // 0 for scenery, or `firstPart` + the building's place in `partIds`.
  readonly parts: Uint16Array;
  readonly index: Uint32Array;
}

// The part of whatever stands in the desert where the second city goes.
export const IN_THE_WAY = 65535;

export const EMPTY_MESH: MeshData = {
  positions: new Float32Array(),
  normals: new Int8Array(),
  colours: new Uint8Array(),
  materials: new Uint8Array(),
  parts: new Uint16Array(),
  index: new Uint32Array(),
};

export interface CityModel {
  readonly city: MeshData;
  // Walls the viewer never sees, which still cast shadows.
  readonly casters: MeshData;
  // The windmill's sails, about `hub`. Their part is the windmill's.
  readonly sails: MeshData;
  readonly hub: Point3;
  // Each facing's vehicles, in the order of `LOOK_IDS`. They and the robot stand about (0, 0).
  readonly cars: Record<Facing, readonly MeshData[]>;
  readonly robot: Record<Facing, MeshData>;
  readonly lamps: readonly TilePoint[];
  readonly partIds: readonly string[];
  // Each city counts from its own number, so no two buildings share one.
  readonly firstPart: number;
}

export class BadModelError extends Error {}

const MAGIC = 0x59544943; // "CITY", read little-endian
const VERSION = 3;
const FACINGS: readonly Facing[] = ["se", "sw", "nw", "ne"];
export const STEPS = 512; // position steps to a tile

const SHIFT = 8; // makes a 24-bit step wrap round in a 32-bit number

// Which way each corner's first triangle faces. Nearly every corner of the
// city belongs to something flat, so its normal need not be sent.
const facingOf = (positions: Float32Array, index: Uint32Array): Int8Array => {
  const facing = new Int8Array(positions.length);
  const seen = new Uint8Array(positions.length / 3);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
    const side = (to: number, axis: number) =>
      (positions[to + axis] - positions[a + axis]) * (axis === 2 ? Z_SCALE : 1);
    // Rows and heights change places in the scene, which turns the cross
    // product round.
    const u = side(b, 2) * side(c, 1) - side(b, 1) * side(c, 2);
    const v = side(b, 0) * side(c, 2) - side(b, 2) * side(c, 0);
    const z = side(b, 1) * side(c, 0) - side(b, 0) * side(c, 1);
    const length = Math.hypot(u, v, z) || 1;
    for (const at of [a, b, c]) {
      if (seen[at / 3]) continue;
      seen[at / 3] = 1;
      facing[at] = Math.round((u / length) * 127);
      facing[at + 1] = Math.round((v / length) * 127);
      facing[at + 2] = Math.round((z / length) * 127);
    }
  }
  return facing;
};
const ALIKE = 4; // of 127

class Writer {
  private readonly bytes: number[] = [];

  byte(n: number) {
    this.bytes.push(n & 255);
  }
  u32(n: number) {
    [0, 8, 16, 24].forEach((shift) => this.byte(n >>> shift));
  }
  // Seven bits a byte, smallest first.
  count(n: number) {
    while (n > 127) {
      this.byte((n & 127) | 128);
      n >>>= 7;
    }
    this.byte(n);
  }
  json(value: unknown) {
    const text = new TextEncoder().encode(JSON.stringify(value));
    this.count(text.length);
    text.forEach((b) => this.byte(b));
  }
  mesh(mesh: MeshData) {
    const seen = new Map<string, number>();
    const palette = new Map<number, number>();
    const corners: number[][] = [];
    const index = Array.from(mesh.index, (i) => {
      const three = (from: ArrayLike<number>) =>
        [0, 1, 2].map((k) => from[i * 3 + k]);
      const [r, g, b] = three(mesh.colours);
      const colour = (r << 16) | (g << 8) | b;
      if (!palette.has(colour)) {
        palette.set(colour, palette.size);
      }
      const corner = [
        ...three(mesh.positions).map((n) => Math.round(n * STEPS)),
        ...three(mesh.normals).map((n) => n >> 1),
        palette.get(colour)!,
        mesh.materials[i],
        mesh.parts[i],
      ];
      const key = corner.join();
      if (!seen.has(key)) {
        seen.set(key, corners.length);
        corners.push(corner);
      }
      return seen.get(key)!;
    });

    const facing = facingOf(
      Float32Array.from(corners.flatMap((c) => c.slice(0, 3))),
      Uint32Array.from(index),
    );
    corners.forEach((corner, i) => {
      const plain = [0, 1, 2].every(
        (k) => Math.abs(corner[3 + k] * 2 - facing[i * 3 + k]) <= ALIKE,
      );
      // No real normal is all zeros.
      if (plain) corner.fill(0, 3, 6);
    });

    this.count(corners.length);
    this.count(index.length);
    this.count(palette.size);
    [...palette.keys()].forEach((colour) =>
      [16, 8, 0].forEach((shift) => this.byte(colour >> shift)),
    );

    for (const axis of [0, 1, 2]) {
      let last = 0;
      const steps = corners.map((corner) => {
        const step = ((corner[axis] - last) << SHIFT) >> SHIFT;
        last = corner[axis];
        return (step << 1) ^ (step >> 31);
      });
      [0, 8, 16].forEach((shift) =>
        steps.forEach((s) => this.byte(s >> shift)),
      );
    }
    [3, 4, 5].forEach((k) => corners.forEach((c) => this.byte(c[k])));
    [0, 8].forEach((shift) => corners.forEach((c) => this.byte(c[6] >> shift)));
    [7, 8].forEach((k) => corners.forEach((c) => this.byte(c[k])));
    corners.forEach((c) => this.byte(c[8] >> 8));

    // Each corner counts back from the next new one, so new ones are zeros.
    let next = 0;
    index.forEach((i) => {
      this.count(next - i);
      next = Math.max(next, i + 1);
    });
  }
  done() {
    return new Uint8Array(this.bytes);
  }
}

class Reader {
  private at = 0;
  constructor(private readonly bytes: Uint8Array) {}

  take(length: number): Uint8Array {
    if (this.at + length > this.bytes.length) {
      throw new BadModelError("the city model is cut short");
    }
    this.at += length;
    return this.bytes.subarray(this.at - length, this.at);
  }
  u32() {
    const [a, b, c, d] = this.take(4);
    return (a | (b << 8) | (c << 16) | (d << 24)) >>> 0;
  }
  count() {
    let n = 0;
    for (let shift = 0; shift < 35; shift += 7) {
      const [b] = this.take(1);
      n |= (b & 127) << shift;
      if (b < 128) {
        return n >>> 0;
      }
    }
    throw new BadModelError("the city model holds a number that never ends");
  }
  json<T>(): T {
    const text = new TextDecoder().decode(this.take(this.count()));
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new BadModelError("the city model's names are unreadable");
    }
  }
  mesh(): MeshData {
    const corners = this.count();
    const length = this.count();
    const palette = this.take(this.count() * 3);
    // Take every plane before making room, so a damaged count throws rather
    // than asking for gigabytes.
    const steps = [0, 1, 2].map(() => this.take(corners * 3));
    const directions = this.take(corners * 3);
    const paint = this.take(corners * 2);
    const materials = this.take(corners).slice();
    const [low, high] = [this.take(corners), this.take(corners)];
    const parts = Uint16Array.from(low, (n, i) => n | (high[i] << 8));
    if (length > this.bytes.length - this.at) {
      throw new BadModelError("the city model is cut short");
    }

    const positions = new Float32Array(corners * 3);
    const normals = new Int8Array(corners * 3);
    const colours = new Uint8Array(corners * 3);
    for (let axis = 0; axis < 3; axis += 1) {
      const plane = steps[axis];
      let last = 0;
      for (let i = 0; i < corners; i += 1) {
        const n =
          plane[i] | (plane[corners + i] << 8) | (plane[corners * 2 + i] << 16);
        last = ((last + ((n >>> 1) ^ -(n & 1))) << SHIFT) >> SHIFT;
        positions[i * 3 + axis] = last / STEPS;
        normals[i * 3 + axis] = directions[corners * axis + i] << 1;
      }
    }
    for (let i = 0; i < corners; i += 1) {
      const colour = (paint[i] | (paint[corners + i] << 8)) * 3;
      for (let k = 0; k < 3; k += 1) {
        colours[i * 3 + k] = palette[colour + k];
      }
    }

    const index = new Uint32Array(length);
    let next = 0;
    for (let i = 0; i < length; i += 1) {
      const corner = next - this.count();
      if (corner < 0 || corner >= corners) {
        throw new BadModelError("the city model has a corner out of place");
      }
      index[i] = corner;
      next = Math.max(next, corner + 1);
    }
    const facing = facingOf(positions, index);
    for (let i = 0; i < normals.length; i += 3) {
      if (normals[i] || normals[i + 1] || normals[i + 2]) continue;
      normals.set(facing.subarray(i, i + 3), i);
    }
    return { positions, normals, colours, materials, parts, index };
  }
}

export const encodeModel = (model: CityModel): Uint8Array => {
  const out = new Writer();
  out.u32(MAGIC);
  out.byte(VERSION);
  out.json({
    hub: model.hub,
    lamps: model.lamps,
    partIds: model.partIds,
    firstPart: model.firstPart,
  });
  [model.city, model.casters, model.sails].forEach((m) => out.mesh(m));
  FACINGS.forEach((facing) => {
    out.count(model.cars[facing].length);
    model.cars[facing].forEach((m) => out.mesh(m));
    out.mesh(model.robot[facing]);
  });
  return out.done();
};

export const decodeModel = (bytes: Uint8Array): CityModel => {
  const from = new Reader(bytes);
  if (from.u32() !== MAGIC || from.take(1)[0] !== VERSION) {
    throw new BadModelError("not a city model this page can read");
  }
  const rest =
    from.json<Pick<CityModel, "hub" | "lamps" | "partIds" | "firstPart">>();
  const [city, casters, sails] = [from.mesh(), from.mesh(), from.mesh()];
  const cars = {} as Record<Facing, MeshData[]>;
  const robot = {} as Record<Facing, MeshData>;
  FACINGS.forEach((facing) => {
    cars[facing] = Array.from({ length: from.count() }, () => from.mesh());
    robot[facing] = from.mesh();
  });
  return { city, casters, sails, cars, robot, ...rest };
};
