import { afterEach, describe, expect, it } from "vitest";
import { toScreen } from "@/lib/iso";
import {
  ball,
  box,
  cylinder,
  dome,
  gable,
  hip,
  opening,
  project,
  taper,
  type Frame,
  type Point3,
} from "./kit";
import { startRecording, stopRecording } from "./record";

const frame: Frame = {
  origin: { x: -96, y: 528 },
  size: { cols: 2, rows: 2 },
};
// That origin is the world tile (15, 18).
const world = ({ u, v, z }: Point3) => ({ u: u + 15, v: v + 18, z });

const closeTo = (point: Point3 | null, { u, v, z }: Point3) => {
  expect(point).not.toBeNull();
  expect(point!.u).toBeCloseTo(u, 6);
  expect(point!.v).toBeCloseTo(v, 6);
  expect(point!.z).toBeCloseTo(z, 6);
};

afterEach(stopRecording);

describe("recording the art in 3D", () => {
  it("changes nothing while it is off", () => {
    expect(project(frame, { u: 0.3, v: 1.1, z: 0.7 })).toEqual({
      x: -96 + ((0.3 - 1.1) * 64) / 2,
      y: 528 + ((0.3 + 1.1) * 32) / 2 - 0.7 * 32,
    });
    expect(toScreen({ col: 3.3, row: 1.7 })).toEqual({
      x: ((3.3 - 1.7) * 64) / 2,
      y: ((3.3 + 1.7) * 32) / 2,
    });
    expect(
      box(frame, { u: 0, v: 0, w: 1, d: 2, h: 0.5 }).top.map(({ x }) => x),
    ).toEqual([-96, -64, -128, -160]);
  });

  it("goes back to today's values once it stops", () => {
    const before = project(frame, { u: 0.3, v: 1.1, z: 0.7 });
    startRecording();
    stopRecording();
    expect(project(frame, { u: 0.3, v: 1.1, z: 0.7 })).toEqual(before);
  });

  it("remembers the 3D place of a point, also once printed in a path", () => {
    const recording = startRecording();
    const place = { u: 0.31, v: 1.17, z: 0.73 };
    const { x, y } = project(frame, place);
    closeTo(recording.pointAt(x, y), world(place));

    const [px, py] = `M ${x} ${y}`.split(" ").slice(1).map(Number);
    closeTo(recording.pointAt(px, py), world(place));

    const tile = toScreen({ col: 4.2, row: 9 });
    closeTo(recording.pointAt(tile.x, tile.y), { u: 4.2, v: 9, z: 0 });
  });

  it("moves no point by more than a thousandth of a pixel", () => {
    const flat = project(frame, { u: 1 / 3, v: 1 / 7, z: 1 / 9 });
    startRecording();
    const { x, y } = project(frame, { u: 1 / 3, v: 1 / 7, z: 1 / 9 });
    expect(Math.abs(x - flat.x)).toBeLessThan(0.001);
    expect(Math.abs(y - flat.y)).toBeLessThan(0.001);
  });

  it("tells apart two points that share a place on screen", () => {
    const recording = startRecording();
    const low = project(frame, { u: 0, v: 0, z: 0 });
    const high = project(frame, { u: 1, v: 1, z: 1 });
    expect(high.x).toBeCloseTo(low.x, 3);
    expect(high.y).toBeCloseTo(low.y, 3);
    closeTo(recording.pointAt(low.x, low.y), { u: 15, v: 18, z: 0 });
    closeTo(recording.pointAt(high.x, high.y), { u: 16, v: 19, z: 1 });
  });

  it("knows no point it did not place", () => {
    const recording = startRecording();
    const { x, y } = project(frame, { u: 1, v: 1, z: 0 });
    expect(recording.pointAt(x + 5, y)).toBeNull();
    expect(recording.pointAt(-96, 528)).toBeNull();
  });

  it("still tells points apart after the ids run round", () => {
    const recording = startRecording();
    const first = project(frame, { u: 0, v: 0, z: 0 });
    for (let i = 0; i < 90_000; i += 1) {
      toScreen({ col: 200, row: 200 });
    }
    const last = project(frame, { u: 1, v: 2, z: 0 });
    closeTo(recording.pointAt(first.x, first.y), { u: 15, v: 18, z: 0 });
    closeTo(recording.pointAt(last.x, last.y), { u: 16, v: 20, z: 0 });
  });

  it("keeps round shapes whole", () => {
    const recording = startRecording();
    const at = { u: 1, v: 1, z: 0.5, r: 0.4 };
    const tank = cylinder(frame, { ...at, h: 0.6 });
    const centre = { u: 16, v: 19, r: 0.4 };
    expect(recording.roundFor(tank.body)).toMatchObject({
      kind: "cone",
      ...centre,
      z: 0.5,
      top: 0.4,
      h: 0.6,
    });
    expect(recording.roundFor(tank.top)).toMatchObject({
      kind: "disc",
      ...centre,
      z: 1.1,
    });
    expect(
      recording.roundFor(taper(frame, { ...at, h: 1, top: 0.2 })),
    ).toMatchObject({ kind: "cone", ...centre, top: 0.2, h: 1 });
    expect(recording.roundFor(ball(frame, at))).toMatchObject({
      kind: "ball",
      ...centre,
    });
    expect(recording.roundFor(dome(frame, { ...at, rise: 0.3 }))).toMatchObject(
      { kind: "dome", ...centre, rise: 0.3 },
    );
    expect(recording.roundFor("M 0 0 Z")).toBeNull();
  });

  it("keeps blocks and roofs whole, each once, and no flat slabs", () => {
    const recording = startRecording();
    const block = { u: 0, v: 0, w: 1, d: 2, h: 1 };
    box(frame, block);
    box(frame, block);
    box(frame, { ...block, h: 0 });
    gable(frame, block, { rise: 0.5, axis: "u" });
    hip(frame, block, 0.4);
    expect(recording.solids).toEqual([
      { kind: "box", u: 15, v: 18, z: 0, w: 1, d: 2, h: 1 },
      {
        kind: "gable",
        u: 15,
        v: 18,
        z: 0,
        w: 1,
        d: 2,
        h: 1,
        rise: 0.5,
        axis: "u",
      },
      { kind: "hip", u: 15, v: 18, z: 0, w: 1, d: 2, h: 1, rise: 0.4 },
    ]);
  });

  it("knows a window or door by its path", () => {
    const recording = startRecording();
    const place = { at: 0.2, width: 0.3, bottom: 0.4, height: 0.3 };
    const d = opening(frame, { u: 0, v: 0, w: 1, d: 1, h: 1 }, "left", place, {
      arch: true,
    });
    expect(recording.openingFor(d)).toEqual(place);
    expect(recording.openingFor("M 0 0 Z")).toBeNull();
  });
});
