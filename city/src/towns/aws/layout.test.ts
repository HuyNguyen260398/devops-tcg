import { describe, expect, it } from "vitest";
import "@/components/useTowns";
import { devops } from "@/towns/devops";
import { roadNetwork, tileKey } from "@/lib/roads";
import type { TileRect } from "@/data/cityGrid";
import { slabs } from "./ground";
import { lamps, parks, parkTrees, plots, roadPlan, topOf } from "./layout";
import { TOPS } from "./kinds";
import { AWS_GROUND, AWS_SPAWN, CENTRAL_PARK } from "./place";
import { QUARTERS } from "./services";
import { aws } from "./town";

const services = QUARTERS.flatMap((quarter) => quarter.services);
const network = roadNetwork(roadPlan, plots);
const tilesIn = ({ col, row, cols, rows }: TileRect) =>
  Array.from({ length: cols * rows }, (_, i) => ({
    col: col + (i % cols),
    row: row + Math.floor(i / cols),
  }));

describe("the services", () => {
  it("are all 282, in 23 quarters", () => {
    expect(QUARTERS).toHaveLength(23);
    expect(services).toHaveLength(282);
  });

  it("are closed to new customers where Amazon says so", () => {
    const closed = services.filter((service) => service.closed);
    expect(closed.map(({ id }) => id.slice("aws/".length))).toEqual(
      (
        "audit-manager cloud-directory systems-manager-incident-manager cloud9 codecatalyst " +
        "infrastructure-composer microservice-extractor-for-net porting-assistant-for-net app2container app-runner " +
        "snowball-edge cloudsearch data-pipeline augmented-ai devops-guru " +
        "forecast fraud-detector kendra monitron workmail " +
        "workspaces-secure-browser application-discovery-service mainframe-modernization migration-hub iot-fleetwise"
      ).split(" "),
    );
  });

  it("each have an address of their own", () => {
    expect(new Set(services.map(({ id }) => id)).size).toBe(282);
    services.forEach(({ id }) => expect(id).toMatch(/^aws\/[a-z0-9-]+$/));
    expect(services.find(({ name }) => name === "S3")?.id).toBe("aws/s3");
    expect(
      services.find(({ name }) => name === "Certificate Manager (ACM)")?.id,
    ).toBe("aws/certificate-manager");
  });
});

describe("the new city's plots", () => {
  it("give every service one, and leave 14 for parks", () => {
    expect(plots.map(({ id }) => id)).toEqual(services.map(({ id }) => id));
    expect(parks).toHaveLength(14);
  });

  it("use all 82 shapes, each in one quarter only", () => {
    expect(new Set(plots.map(({ shape }) => shape)).size).toBe(82);
    expect(Math.max(...plots.map(({ shape }) => shape))).toBe(81);
    const homes = new Map(plots.map(({ shape, quarter }) => [shape, quarter]));
    plots.forEach(({ shape, quarter }) =>
      expect(homes.get(shape)).toBe(quarter),
    );
  });

  it("give a checked service the building that suits it", () => {
    QUARTERS.forEach(({ services: its }) => {
      const mine = plots.filter(({ id }) => its.some((one) => one.id === id));
      const first = Math.min(...mine.map(({ shape }) => shape));
      mine.forEach(({ id, shape, kind }) => {
        if (kind !== undefined) expect(shape - first, id).toBe(kind);
      });
    });
  });

  it("know how high each building is", () => {
    const topAt = (id: string) => topOf(plots.find((plot) => plot.id === id)!);
    expect(topAt("aws/iam")).toBe(TOPS["security-identity-and-compliance"][0]);
    expect(topAt("aws/lambda")).toBe(TOPS.compute[2]);
    const dcv = plots.find(({ id }) => id === "aws/dcv")!;
    expect(topOf(dcv)).toBe(devops.buildings[dcv.shape].top);
    expect(aws.byId("aws/iam")!.top).toBe(topAt("aws/iam"));
  });

  it("leave the other quarters' buildings as they were", () => {
    const borrowed = plots.filter(({ kind }) => kind === undefined);
    expect(borrowed.map(({ shape }) => shape).join(" ")).toMatchInlineSnapshot(
      `"56 58 59 57 58 59 60 62 63 61 62 63 61 62 63 64 66 67 65 66 67 65 66 67 65 66 68 70 71 69 70 71 69 70 71 69 72 73 74 76 77 75 76 77 75 76 77 75 78 79 80 81"`,
    );
  });

  it("share no tile, with each other, a park or a road", () => {
    const all = [...plots.map(({ tile }) => tile), ...parks].flatMap((tile) =>
      tilesIn({ ...tile, cols: 2, rows: 2 }),
    );
    expect(new Set(all.map(tileKey)).size).toBe((282 + 14) * 4);
    const central = new Set(tilesIn(CENTRAL_PARK).map(tileKey));
    for (const tile of all) {
      expect(network.isRoad(tile)).toBe(false);
      expect(central.has(tileKey(tile))).toBe(false);
      expect(tile.col).toBeGreaterThanOrEqual(AWS_GROUND.col);
      expect(tile.col).toBeLessThan(AWS_GROUND.col + AWS_GROUND.cols);
      expect(tile.row).toBeGreaterThanOrEqual(AWS_GROUND.row);
      expect(tile.row).toBeLessThan(AWS_GROUND.row + AWS_GROUND.rows);
    }
  });

  it("keep a quarter's services side by side", () => {
    plots.slice(1).forEach((plot, i) => {
      const before = plots[i];
      expect(plot.quarter - before.quarter).toBeGreaterThanOrEqual(0);
      const across = Math.abs(plot.tile.col - before.tile.col);
      const down = plot.tile.row - before.tile.row;
      // The row through the middle jumps over the central park.
      const inMiddle = plot.tile.row >= 12 && plot.tile.row < 16;
      expect(across).toBeLessThanOrEqual(inMiddle ? 26 : 8);
      expect(Math.abs(down)).toBeLessThanOrEqual(8);
    });
  });
});

describe("the new city's roads", () => {
  it("reach every door from where the robot starts", () => {
    expect(network.doors.size).toBe(282);
    network.doors.forEach((door) =>
      expect(network.route(AWS_SPAWN, door)).not.toBeNull(),
    );
  });

  it("carry the highway straight through", () => {
    for (let col = 72; col < 140; col++) {
      expect(network.isRoad({ col, row: 10 })).toBe(true);
      expect(network.isRoad({ col, row: 11 })).toBe(true);
    }
  });
});

describe("the central park", () => {
  it("is walked only at its two gates", () => {
    expect(tilesIn(CENTRAL_PARK).filter(network.isRoad)).toEqual([
      { col: 105, row: 12 },
      { col: 106, row: 12 },
      { col: 105, row: 15 },
      { col: 106, row: 15 },
    ]);
  });

  it("has 40 trees of three kinds, all inside it", () => {
    expect(parkTrees).toHaveLength(40);
    expect(new Set(parkTrees.map(({ species }) => species)).size).toBe(3);
    parkTrees.forEach(({ at }) => {
      expect(at.col).toBeGreaterThan(98);
      expect(at.col).toBeLessThan(114);
      expect(at.row).toBeGreaterThan(12);
      expect(at.row).toBeLessThan(16);
    });
  });
});

describe("the new city's ground", () => {
  it("stays on its own ground, give or take the kerb", () => {
    slabs.forEach(({ col, row, cols, rows }) => {
      expect(col).toBeGreaterThanOrEqual(AWS_GROUND.col - 0.25);
      expect(row).toBeGreaterThanOrEqual(AWS_GROUND.row - 0.25);
      expect(col + cols).toBeLessThanOrEqual(140.25);
      expect(row + rows).toBeLessThanOrEqual(36.25);
    });
  });

  it("stands every lamp on a pavement, not on the road", () => {
    expect(lamps.length).toBeGreaterThan(74);
    lamps.forEach((lamp) =>
      expect(
        slabs.some(
          ({ col, row, cols, rows }) =>
            cols === 4.5 &&
            rows === 4.5 &&
            lamp.col > col &&
            lamp.col < col + cols &&
            lamp.row > row &&
            lamp.row < row + rows,
        ),
      ).toBe(true),
    );
  });
});
