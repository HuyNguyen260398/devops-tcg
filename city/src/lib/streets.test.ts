import { describe, expect, it } from "vitest";
import { CITY_SIZE } from "@/data/cityGrid";
import { placements, worldTile } from "@/data/placements";
import { ROADS, isRoad, tileKey } from "./roads";
import {
  CARS,
  LAMPS,
  SEGMENTS,
  centreLinePath,
  meetsMajor,
  zebraPath,
} from "./streets";

const count = (d: string) => d.split("M").length - 1;
const floor = ({ col, row }: { col: number; row: number }) => ({
  col: Math.floor(col),
  row: Math.floor(row),
});
const onPlot = (at: { col: number; row: number }) =>
  placements.some((p) => {
    const t = worldTile(p);
    return (
      at.col >= t.col &&
      at.col < t.col + p.footprint.cols &&
      at.row >= t.row &&
      at.row < t.row + p.footprint.rows
    );
  });

describe("street segments", () => {
  it("cover only carriageway, never the square", () => {
    for (const s of SEGMENTS) {
      for (let n = s.from; n < s.to; n++) {
        for (let across = 0; across < s.band.width; across++) {
          const tile =
            s.axis === "row"
              ? { col: s.band.from + across, row: n }
              : { col: n, row: s.band.from + across };
          expect(ROADS.get(tileKey(tile))?.kind).not.toBe("square");
          expect(isRoad(tile)).toBe(true);
        }
      }
    }
  });

  it("end only at a crossing or the square", () => {
    const along = (s: (typeof SEGMENTS)[number], n: number) =>
      s.axis === "row"
        ? { col: s.band.from, row: n }
        : { col: n, row: s.band.from };
    for (const s of SEGMENTS) {
      expect(isRoad(along(s, s.from - 1))).toBe(true);
      expect(isRoad(along(s, s.to))).toBe(true);
    }
  });

  it("get one centre line each, and zebras at major crossings", () => {
    expect(count(centreLinePath())).toBe(SEGMENTS.length);
    const ends = SEGMENTS.flatMap((s) => [
      meetsMajor(s, s.from - 1),
      meetsMajor(s, s.to),
    ]).filter(Boolean).length;
    expect(count(zebraPath())).toBe(ends);
    expect(ends).toBeGreaterThan(0);
  });
});

describe("street furniture", () => {
  it("stands lamps and cars on the road, inside the town", () => {
    for (const { at } of [...LAMPS, ...CARS]) {
      expect(isRoad(floor(at)), `${at.col},${at.row}`).toBe(true);
      expect(onPlot(at)).toBe(false);
      expect(at.col).toBeGreaterThan(0);
      expect(at.row).toBeGreaterThan(0);
      expect(at.col).toBeLessThan(CITY_SIZE.cols);
      expect(at.row).toBeLessThan(CITY_SIZE.rows);
    }
  });

  it("parks a car on every third main-road stretch", () => {
    expect(LAMPS.length).toBeGreaterThan(0);
    expect(CARS.length).toBe(Math.floor((LAMPS.length + 1) / 3));
  });
});
