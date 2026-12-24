import { describe, expect, it } from "vitest";
import { blendLight, lightFor, TIMES } from "./light";

const brightness = (rgb: readonly number[]) =>
  rgb.reduce((sum, n) => sum + n, 0);

describe("the light through the day", () => {
  it("darkens from day to dusk to night, as the lamps come on", () => {
    const [day, dusk, night] = TIMES.map(lightFor);
    expect(TIMES).toEqual(["day", "dusk", "night"]);
    expect(brightness(day.sun)).toBeGreaterThan(brightness(dusk.sun));
    expect(brightness(dusk.sun)).toBeGreaterThan(brightness(night.sun));
    expect([day.lamps, night.lamps]).toEqual([0, 1]);
    expect(dusk.lamps).toBeGreaterThan(0);
    expect(dusk.lamps).toBeLessThan(1);
  });

  it("keeps the evening sun warm and the night cool", () => {
    const { sun: dusk } = lightFor("dusk");
    const { sun: night } = lightFor("night");
    expect(dusk[0]).toBeGreaterThan(dusk[2]);
    expect(night[2]).toBeGreaterThan(night[0]);
  });

  it("blends one time into the next", () => {
    const [day, night] = [lightFor("day"), lightFor("night")];
    expect(blendLight(day, night, 0)).toEqual(day);
    expect(blendLight(day, night, 1)).toEqual(night);
    expect(blendLight(day, night, 0.5).lamps).toBe(0.5);
  });
});
