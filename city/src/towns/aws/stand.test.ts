import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Workshop } from "@/scene/CityScene";
import { IN_THE_WAY } from "@/scene/modelFormat";
import type { Unpacked } from "@/scene/unpack";
import { addTown, makeRoomFor, showSkyline } from "./stand";

const ground = { col: 72, row: -8, cols: 68, rows: 44 };
const block = {
  tile: { col: 80, row: 4 },
  footprint: { cols: 2, rows: 2 },
  height: 2,
  colour: "#c06040",
};
const parts = {
  city: { name: "city" },
  casters: { name: "casters" },
  edges: Uint32Array.of(0, 1),
  outlines: new Map([["aws/ec2", "M0 0"]]),
  lamps: [{ col: 80, row: 3 }],
  partIds: ["aws/ec2"],
  firstPart: 1000,
} as unknown as Unpacked;
const buildings = [
  {
    id: "aws/ec2",
    tile: { col: 80, row: 4 },
    footprint: { cols: 2, rows: 2 },
  },
];

const workshop = () => {
  const done: string[] = [];
  const say = (what: string) =>
    vi.fn(() => {
      done.push(what);
    });
  const town = { shadeIn: say("shade") };
  const mesh = {
    geometry: { dispose: say("shape gone") },
    material: { opacity: 1, dispose: say("paint gone") },
    removeFromParent: say("blocks gone"),
  };
  let over = false;
  const bench = {
    home: {
      city: {
        geometry: {
          attributes: {
            part: { array: Uint16Array.of(5, 5, 5, IN_THE_WAY, 5, 5) },
          },
          index: {
            array: Uint32Array.of(3, 4, 5, 0, 1, 2),
            needsUpdate: false,
          },
          setDrawRange: vi.fn(),
        },
      },
      paint: { clone: () => ({}), onBeforeCompile: "the city's own" },
    },
    eye: { far: 400 },
    highway: { towns: [{ from: 0, to: 44 }] },
    plots: new Map(),
    outlines: new Map(),
    shape: vi.fn((arrays) => arrays),
    place: vi.fn(() => mesh),
    raiseTown: vi.fn(() => {
      done.push("buildings");
      return town;
    }),
    lightLamps: say("lamps"),
    lineRound: say("edges"),
    shineOn: vi.fn(),
    request: vi.fn(),
    over: () => over,
  };
  return {
    bench: bench as unknown as Workshop,
    fake: bench,
    mesh,
    done,
    end: () => (over = true),
  };
};

describe("standing a second city up", () => {
  let frames: FrameRequestCallback[] = [];
  let now = 0;
  const frame = async (ms = 16) => {
    now += ms;
    const due = frames;
    frames = [];
    due.forEach((run) => run(now));
    await Promise.resolve();
    await Promise.resolve();
  };
  beforeEach(() => {
    frames = [];
    now = 0;
    vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) =>
      frames.push(run),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it("clears its ground, sees deeper, and slows the highway through it", () => {
    const { bench, fake } = workshop();
    makeRoomFor(bench, ground);
    const { geometry } = fake.home.city;
    expect([...geometry.index.array].slice(0, 3)).toEqual([0, 1, 2]);
    expect(geometry.setDrawRange).toHaveBeenCalledWith(0, 3);
    expect(geometry.index.needsUpdate).toBe(true);
    expect(fake.eye.far).toBe(1000);
    expect(fake.highway.towns).toEqual([
      { from: 0, to: 44 },
      { from: 72, to: 140 },
    ]);
  });

  it("paints the blocks as the city is painted, able to fade", () => {
    const { bench, fake } = workshop();
    showSkyline(bench, [block]);
    const [, paint] = fake.place.mock.calls[0] as unknown as [
      unknown,
      { onBeforeCompile: unknown; transparent: boolean },
    ];
    expect(paint).toMatchObject({
      onBeforeCompile: "the city's own",
      transparent: true,
    });
  });

  it("spends a frame on each part, then fades the blocks", async () => {
    const { bench, fake, mesh, done } = workshop();
    const blocks = showSkyline(bench, [block]);
    const added = addTown(bench, { ground, buildings }, parts, blocks, false);
    expect(done).toEqual(["buildings"]);
    await frame();
    expect(done.at(-1)).toBe("shade");
    await frame();
    expect(done.at(-1)).toBe("lamps");
    await frame();
    expect(done.at(-1)).toBe("edges");
    expect(done).toHaveLength(4);
    expect(fake.outlines.get("aws/ec2")).toBe("M0 0");
    expect(fake.plots.get("aws/ec2")).toMatchObject({ part: 1000 });
    await frame();
    await frame(200);
    expect(mesh.material.opacity).toBeCloseTo(0.5);
    await frame(200);
    expect(done.slice(4)).toEqual(["blocks gone", "shape gone", "paint gone"]);
    await expect(added).resolves.toBe(true);
  });

  it("drops the blocks at once when things do not move", async () => {
    const { bench, done } = workshop();
    const blocks = showSkyline(bench, [block]);
    const added = addTown(bench, { ground, buildings }, parts, blocks, true);
    await frame();
    await frame();
    await frame();
    await expect(added).resolves.toBe(true);
    expect(done).toContain("blocks gone");
  });

  it("touches nothing of a scene that has ended before", async () => {
    const { bench, done, end } = workshop();
    const blocks = showSkyline(bench, [block]);
    end();
    await expect(
      addTown(bench, { ground, buildings }, parts, blocks, false),
    ).resolves.toBe(false);
    expect(done).toEqual([]);
  });

  it("stops where it is when the scene has ended", async () => {
    const { bench, done, end } = workshop();
    const blocks = showSkyline(bench, [block]);
    const added = addTown(bench, { ground, buildings }, parts, blocks, false);
    end();
    await frame();
    await expect(added).resolves.toBe(false);
    expect(done).toEqual(["buildings"]);
  });
});
