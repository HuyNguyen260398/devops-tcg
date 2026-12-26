import { describe, expect, it } from "vitest";
import { RECENT, glideOn, speedAtLift, type Sample } from "./glide";

const drag = (step: number, count = 6): Sample[] =>
  Array.from({ length: count }, (_, i) => ({ x: i * step, y: 0, t: i * 16 }));

describe("speedAtLift", () => {
  it("is the finger's speed over its last moments", () => {
    expect(speedAtLift(drag(16), 80)).toEqual({ x: 1, y: 0 });
  });

  it("is nothing for a finger that rested before it lifted", () => {
    expect(speedAtLift(drag(16), 80 + RECENT)).toBeNull();
  });

  it("is nothing for a slow drag, or a single touch", () => {
    expect(speedAtLift(drag(1), 80)).toBeNull();
    expect(speedAtLift(drag(16, 1), 0)).toBeNull();
  });

  it("has a limit, in the finger's own direction", () => {
    const speed = speedAtLift(
      [
        { x: 0, y: 0, t: 0 },
        { x: 600, y: 800, t: 1 },
      ],
      1,
    );
    expect(Math.hypot(speed!.x, speed!.y)).toBeCloseTo(4);
    expect(speed!.y / speed!.x).toBeCloseTo(800 / 600);
  });
});

describe("glideOn", () => {
  const run = (ms: number) => {
    let speed: { x: number; y: number } | null = { x: 1, y: -0.5 };
    let x = 0;
    let time = 0;
    while (speed && time < 10_000) {
      const step = glideOn(speed, ms);
      x += step.by.x;
      speed = step.speed;
      time += ms;
    }
    return { x, time };
  };

  it("slows down and ends within a second or so", () => {
    expect(run(16).time).toBeLessThan(1200);
  });

  it("goes as far on a slow phone as on a fast one", () => {
    expect(run(33).x).toBeCloseTo(run(8).x, -1);
  });
});
