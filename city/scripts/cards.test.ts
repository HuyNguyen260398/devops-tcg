// @vitest-environment node
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { logoOf } from "@/towns/aws/Logo";
import logos from "@/towns/aws/logos.json";
import { QUARTERS } from "@/towns/aws/services";
import { writeCards, writeLogos } from "./cards.mjs";

const dir = mkdtempSync(join(tmpdir(), "cards-"));
const read = (name: string) =>
  JSON.parse(readFileSync(join(dir, name), "utf8"));

describe("the card texts a visitor fetches", () => {
  beforeAll(async () => {
    writeFileSync(join(dir, "gone.json"), "{}");
    await writeCards(dir);
  });

  it("are a file for each quarter, and nothing left from before", () => {
    expect(readdirSync(dir).sort()).toEqual(
      [...QUARTERS.map(({ id }) => `${id}.json`), "keywords.json"].sort(),
    );
  });

  it("hold each service once, in its own quarter", () => {
    QUARTERS.forEach(({ id, services }) => {
      const texts = read(`${id}.json`);
      expect(Object.keys(texts)).toEqual(services.map(({ id }) => id));
      services.forEach(({ id }) => {
        expect(texts[id].definition).toBeTruthy();
        expect(texts[id]).not.toHaveProperty("id");
      });
    });
  });

  it("have every service's keywords together, for the search", () => {
    const keywords = read("keywords.json");
    expect(Object.keys(keywords)).toHaveLength(282);
    expect(keywords["aws/s3"]).toHaveLength(5);
  });

  it("are small", () => {
    const sizeOf = (name: string) =>
      gzipSync(readFileSync(join(dir, name))).byteLength;
    QUARTERS.forEach(({ id }) =>
      expect(sizeOf(`${id}.json`), id).toBeLessThanOrEqual(9_000),
    );
    // Fetched only by whoever opens the list.
    expect(sizeOf("keywords.json")).toBeLessThanOrEqual(11_000);
  });
});

describe("the logos a visitor fetches", () => {
  const services = QUARTERS.flatMap(({ services }) => services);
  const kept = "src/towns/aws/logos";
  const out = mkdtempSync(join(tmpdir(), "logos-"));
  const fileOf = (id: string) => join(out, logoOf(id).split("/").pop()!);
  beforeAll(() => writeLogos(out));

  it("are one for each service, under the address its card asks for", () => {
    expect(Object.keys(logos)).toEqual(services.map(({ id }) => id));
    expect(readdirSync(out)).toHaveLength(282);
    expect(logoOf("aws/s3")).toBe("/towns/aws/logos/s3.svg");
    services.forEach(({ id }) =>
      expect(statSync(fileOf(id)).size, id).toBeGreaterThan(0),
    );
  });

  it("are Amazon's own files, as they came", () => {
    expect(
      readFileSync(fileOf("aws/s3")).equals(
        readFileSync(join(kept, "Arch_Amazon-Simple-Storage-Service_64.svg")),
      ),
    ).toBe(true);
  });

  it("keep no file that no service uses", () => {
    expect(readdirSync(kept).sort()).toEqual(
      [...new Set(Object.values(logos))].map((name) => `${name}.svg`).sort(),
    );
  });

  it("are small, and pictures only", () => {
    readdirSync(kept).forEach((name) => {
      const svg = readFileSync(join(kept, name), "utf8");
      expect(svg.length, name).toBeLessThanOrEqual(16_000);
      expect(svg, name).not.toMatch(/<script|<foreignObject|<image|\son\w+=/i);
    });
  });
});
