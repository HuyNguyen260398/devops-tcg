import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import cards from "@/towns/aws/cards.json";
import { QUARTERS } from "@/towns/aws/services";
import { firstScripts } from "./first-load";

// Reads the built site, so it is skipped until `pnpm build` has run. CI runs
// it again after its build.
const PAGE = "out/index.html";
const STATIC = "out/_next/static";
const TEXTS = "out/towns/aws/cards";
const built = existsSync(PAGE);

// The first page's JavaScript, Brotli. It was 194,738 before the 3D city, and
// 226,874 with 99 buildings and the way to a second city (2026-12-28). Raise
// it only for a feature that every visitor gets, measured before and after.
const FIRST_LOAD = 228_000;
// Everything the 3D city brings with it: Three.js, the scene and the model.
// A street of seven buildings adds about 7 KB of model (2026-12-25: 225,902
// with Station Street), and Beacon Street's six, which have more stone and
// tile in them, 9 KB (2026-12-25: 234,974 with both). Watch Corners' seven added 8 KB
// (2026-12-25: 243,339 with them), and the Cornerstone church 1.4 KB
// (2026-12-25: 244,698 with it). Crossroads' four added 3.9 KB (2026-12-26: 248,580
// with them).
const SCENE = 249_600;
// What a visitor to the second city downloads for its 3D, on the way there.
// With 24 buildings of its own it was 91,262 (2026-12-29). With 40 it is 74,227
// (2026-12-30), since those no longer send a second copy to cast their shadows.
const SECOND_CITY = 94_000;
// The texts of a quarter's cards, and the words to search all of them by,
// gzipped as CloudFront sends them.
const QUARTER = 9_000;
const KEYWORDS = 11_000;

const packed = (path: string) =>
  brotliCompressSync(readFileSync(path)).byteLength;
// The sizes of a city's 3D files, which are packed already.
const modelsOf = (city: string) =>
  readdirSync(join(STATIC, "media"))
    .filter((name) => name.startsWith(`${city}.`) && name.endsWith(".model"))
    .map((name) => readFileSync(join(STATIC, "media", name)).byteLength);
const sum = (sizes: number[]) => sizes.reduce((a, b) => a + b, 0);

describe.skipIf(!built)("what a visitor downloads (needs a build)", () => {
  const first = built ? firstScripts(readFileSync(PAGE, "utf8")) : [];

  it("adds next to nothing before the map shows", () => {
    expect(sum(first.map((src) => packed(`out${src}`)))).toBeLessThanOrEqual(
      FIRST_LOAD,
    );
  });

  it("keeps the 3D city small", () => {
    // Next names a page's own scripts after it; what is imported later is
    // numbered.
    const later = readdirSync(join(STATIC, "chunks"))
      .filter((name) => /^[\da-z]+\.[\da-f]+\.js$/.test(name))
      .map((name) => join(STATIC, "chunks", name))
      .filter((path) => !first.some((src) => path === `out${src}`));
    expect(
      later.some((path) =>
        readFileSync(path, "utf8").includes("WebGLRenderer"),
      ),
    ).toBe(true);
    const models = modelsOf("city");
    expect(models).toHaveLength(1);
    expect(sum([...later.map(packed), ...models])).toBeLessThan(SCENE);
  });

  it("keeps the second city small, and out of everybody else's way", () => {
    const [model, ...more] = modelsOf("aws");
    expect(more).toEqual([]);
    expect(model).toBeLessThanOrEqual(SECOND_CITY);
    const { definition } = cards.find(({ id }) => id === "aws/s3")!;
    first.forEach((src) => {
      const script = readFileSync(`out${src}`, "utf8");
      expect(script).not.toContain("Certificate Manager");
      expect(script).not.toContain(definition);
    });
  });

  it("sends a service's text in small parts", () => {
    const files = readdirSync(TEXTS);
    expect(files).toHaveLength(QUARTERS.length + 1);
    files.forEach((name) =>
      expect(
        gzipSync(readFileSync(join(TEXTS, name))).byteLength,
        name,
      ).toBeLessThanOrEqual(name === "keywords.json" ? KEYWORDS : QUARTER),
    );
  });
});
