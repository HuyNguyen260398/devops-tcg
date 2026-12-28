// @vitest-environment node
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { QUARTERS } from "@/towns/aws/services";
import { writeCards } from "./cards.mjs";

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
