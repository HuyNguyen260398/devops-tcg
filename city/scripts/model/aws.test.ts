import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { depthKey } from "@/lib/iso";
import { WATER, encodeModel, type CityModel } from "@/scene/modelFormat";
import { lamps, plots } from "@/towns/aws/layout";
import { CENTRAL_PARK } from "@/towns/aws/place";
import { exportCity } from "./export";

describe("the second city, stamped from the first", () => {
  let devops: CityModel;
  let aws: CityModel;
  let stamps: typeof import("./aws");
  beforeAll(async () => {
    devops = await exportCity(readFileSync("src/app/globals.css", "utf8"));
    // Not before: some of what it imports has to be recorded.
    stamps = await import("./aws");
    aws = stamps.stampAws(devops);
  }, 60_000);

  it("has a part for every service, in painter's order", () => {
    const inOrder = [...plots].sort(
      (a, b) => depthKey(a.tile, a.footprint) - depthKey(b.tile, b.footprint),
    );
    expect(aws.firstPart).toBe(1000);
    expect(aws.partIds).toEqual(inOrder.map(({ id }) => id));
    const triangles = new Map<number, number>();
    aws.city.index.forEach((i) => {
      const part = aws.city.parts[i];
      triangles.set(part, (triangles.get(part) ?? 0) + 1 / 3);
    });
    aws.partIds.forEach((id, i) =>
      expect(triangles.get(1000 + i) ?? 0, id).toBeGreaterThan(20),
    );
  });

  it("stands every building on its own plot", () => {
    const at = new Map(plots.map(({ id, tile }) => [id, tile]));
    const { positions, parts } = aws.city;
    expect(positions.every(Number.isFinite)).toBe(true);
    let astray = 0;
    parts.forEach((part, i) => {
      if (part < 1000) return;
      const { col, row } = at.get(aws.partIds[part - 1000])!;
      const [u, v] = [positions[i * 3], positions[i * 3 + 1]];
      if (u < col - 0.6 || u > col + 2.6 || v < row - 0.6 || v > row + 2.6)
        astray++;
    });
    expect(astray).toBe(0);
  });

  it("has water in the central park, and its street lamps", () => {
    const { positions, materials } = aws.city;
    const { col, row, cols, rows } = CENTRAL_PARK;
    const wet = [...materials.keys()].filter(
      (i) =>
        materials[i] === WATER &&
        positions[i * 3] > col &&
        positions[i * 3] < col + cols &&
        positions[i * 3 + 1] > row &&
        positions[i * 3 + 1] < row + rows,
    );
    expect(wet.length).toBeGreaterThan(100);
    expect(aws.lamps).toEqual(lamps);
  });

  it("takes trees, lamps and gardens without a neighbour's bits", () => {
    const pictures = stamps.awsPictures(devops);
    const wide = (name: string) =>
      pictures[name].box.maxX - pictures[name].box.minX;
    expect(wide("lamp")).toBeLessThan(20);
    ["pine", "oak", "lollipop"].forEach((species) =>
      expect(wide(`tree-${species}`)).toBeLessThan(45),
    );
    // The first city's street lamps are nearly black.
    for (let i = 0; i < 5; i++) {
      expect(pictures[`park-${i}`].svg).not.toMatch(
        /fill="#[0-3].[0-2].[0-2]./,
      );
    }
  });

  it("fits its size limit, and is the same bytes every time", () => {
    const bytes = encodeModel(aws);
    expect(gzipSync(bytes, { level: 9 }).length).toBeLessThanOrEqual(90_000);
    expect(encodeModel(stamps.stampAws(devops))).toEqual(bytes);
  }, 60_000);

  it("comes as pictures too: each shape, and grey where a service is closed", () => {
    const pictures = stamps.awsPictures(devops);
    const names = Object.keys(pictures);
    const named = (pattern: RegExp) =>
      names.filter((name) => pattern.test(name));
    const shapes = new Set(
      named(/^shape-/).map((name) => name.replace("-closed", "")),
    );
    expect(shapes.size).toBe(82);
    expect(named(/^shape-\d+-closed$/).length).toBeGreaterThan(0);
    expect(named(/^park-\d$/)).toHaveLength(5);
    expect(named(/^tree-(pine|oak|lollipop)$/)).toHaveLength(3);
    expect(named(/^central-(back|fountain|front)$/)).toHaveLength(3);
    expect(names).toContain("lamp");
    Object.values(pictures).forEach(({ svg, box }) => {
      expect(svg).toContain("<path");
      expect(box.maxX - box.minX).toBeGreaterThan(1);
      expect(box.maxY - box.minY).toBeGreaterThan(1);
    });
  });
});
