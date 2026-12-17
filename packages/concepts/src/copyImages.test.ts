import { mkdtemp, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  IMAGES_DIR,
  copyImages,
  selectImages,
} from "../scripts/copy-images.mjs";
import { conceptCards } from "./conceptCards";

const scratch = () => mkdtemp(path.join(tmpdir(), "concept-images-"));

describe("concept artwork", () => {
  it("holds both drawings for every card", () => {
    for (const card of conceptCards) {
      for (const src of [card.image.src, card.image.sketch.src]) {
        expect(src, card.id).toMatch(/^\/images\/[^/]+$/);
        expect(
          existsSync(path.join(IMAGES_DIR, src.slice("/images/".length))),
          src,
        ).toBe(true);
      }
    }
  });

  it("keeps the licence notes beside the art", () => {
    expect(existsSync(path.join(IMAGES_DIR, "ATTRIBUTION.md"))).toBe(true);
  });
});

describe("selectImages", () => {
  const names = ["b-sketch.svg", "ATTRIBUTION.md", "a-thumbnail.webp"];

  it("takes everything, sorted, by default", () => {
    expect(selectImages(names)).toEqual([
      "ATTRIBUTION.md",
      "a-thumbnail.webp",
      "b-sketch.svg",
    ]);
  });

  it("keeps only sketches and the licence notes when asked", () => {
    expect(selectImages(names, { sketchesOnly: true })).toEqual([
      "ATTRIBUTION.md",
      "b-sketch.svg",
    ]);
  });
});

describe("copyImages", () => {
  it("replaces the destination with the selected files", async () => {
    const source = await scratch();
    const destination = await scratch();

    await writeFile(path.join(source, "x-sketch.svg"), "<svg/>");
    await writeFile(path.join(source, "x-thumbnail.webp"), "webp");
    await writeFile(path.join(source, "ATTRIBUTION.md"), "notes");
    await writeFile(path.join(destination, "stale.webp"), "old");

    const copied = await copyImages(destination, {
      source,
      sketchesOnly: true,
    });

    expect(copied).toEqual(["ATTRIBUTION.md", "x-sketch.svg"]);
    expect((await readdir(destination)).sort()).toEqual(copied);
  });

  it("copies the real artwork by default", async () => {
    const destination = path.join(await scratch(), "images");
    const copied = await copyImages(destination);

    expect(copied.length).toBe(conceptCards.length * 2 + 1);
    expect((await readdir(destination)).length).toBe(copied.length);
  });
});
