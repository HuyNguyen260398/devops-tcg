import { describe, expect, it } from "vitest";
import { firstDensity, nextDensity } from "./quality";

describe("how sharply the city is drawn", () => {
  it.each([
    [2, 29, 1.5],
    [2, 29.9, 2],
    [1.5, 29, 1],
    [1, 10, 1],
    [2, 31, 2],
    [1.25, 29, 1],
    [1, 60, 1],
  ])("from %f at %i frames a second goes to %f", (density, fps, next) => {
    expect(nextDensity(density, fps)).toBe(next);
  });

  it("starts sharp on a desktop and lighter on a phone", () => {
    expect(firstDensity(3, false)).toBe(2);
    expect(firstDensity(1, false)).toBe(1);
    expect(firstDensity(3, true)).toBe(1.5);
    expect(firstDensity(1, true)).toBe(1);
  });
});
