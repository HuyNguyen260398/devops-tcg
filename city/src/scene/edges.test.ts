import { describe, expect, it } from "vitest";
import { edgesOf } from "./edges";

const finish = (work: Generator<void, Uint32Array>): Uint32Array => {
  for (;;) {
    const step = work.next();
    if (step.done) return step.value;
  }
};
const pairs = (index: Uint32Array, position: Float32Array) => {
  const at = (i: number) => position.slice(i * 3, i * 3 + 3).join();
  return Array.from({ length: index.length / 2 }, (_, i) =>
    [at(index[i * 2]), at(index[i * 2 + 1])].sort().join(" "),
  ).sort();
};

describe("finding the edges of the city", () => {
  it("draws the outside of a flat face, not the cut across it", () => {
    // A square in two triangles that do not share their corners.
    const position = new Float32Array(
      [
        [0, 1, 0],
        [0, 1, 1],
        [1, 1, 1],
        [0, 1, 0],
        [1, 1, 1],
        [1, 1, 0],
      ].flat(),
    );
    const index = Uint32Array.from([0, 1, 2, 3, 4, 5]);
    const found = pairs(
      finish(edgesOf({ position, index }, () => true)),
      position,
    );
    expect(found).toEqual([
      "0,1,0 0,1,1",
      "0,1,0 1,1,0",
      "0,1,1 1,1,1",
      "1,1,0 1,1,1",
    ]);
  });

  it("draws a sharp fold and leaves a gentle one smooth", () => {
    const fold = (height: number) => {
      const position = new Float32Array(
        [
          [0, 1, 0],
          [0, 1, 1],
          [1, 1, 0],
          [-1, 1 - height, 0],
        ].flat(),
      );
      const index = Uint32Array.from([0, 1, 2, 0, 3, 1]);
      return pairs(finish(edgesOf({ position, index }, () => true)), position);
    };
    expect(fold(2)).toContain("0,1,0 0,1,1");
    expect(fold(0.2)).not.toContain("0,1,0 0,1,1");
  });

  it("leaves out what it is told to, and rests along the way", () => {
    const position = new Float32Array(9 * 3000).map((_, i) => (i * 7919) % 97);
    const index = Uint32Array.from({ length: 9000 }, (_, i) => i);
    const work = edgesOf({ position, index }, (x) => x < 0);
    let rests = 0;
    let step = work.next();
    while (!step.done) {
      rests += 1;
      step = work.next();
    }
    expect(rests).toBeGreaterThan(3);
    expect(step.value).toHaveLength(0);
  });
});
