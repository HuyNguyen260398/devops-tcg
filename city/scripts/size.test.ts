import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { brotliCompressSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { firstScripts } from "./first-load";

// Reads the built site, so it is skipped until `pnpm build` has run. CI runs
// it again after its build.
const PAGE = "out/index.html";
const STATIC = "out/_next/static";
const built = existsSync(PAGE);

// The first page's JavaScript, Brotli, before there was a 3D city: measured
// on main at 73b8328, 2026-12-24. The limit is for the 3D: raise this figure
// only for a feature that visitors get without it, measured before and after.
// The kinds of vehicle on the drawn map added 1,645 (2026-12-24: 198,675 on
// main at 97fb2d4, 200,320 with them). Station Street's seven concepts and
// their drawings added 7,407 (2026-12-25: 207,727 with them), and Beacon
// Street's six added 7,290 (2026-12-25: 215,017 with them). Watch Corners'
// seven added 8,794 (2026-12-25: 223,811 with them), and the Cornerstone
// church 1,445 (2026-12-25: 225,256 with it), and Crossroads' four 5,167
// (2026-12-26: 230,423 with them). The glide, the card's places and the ranked
// search added 1,212 (2026-12-26: 231,635 with them).
const BEFORE = 194_738 + 1_645 + 7_407 + 7_290 + 8_794 + 1_445 + 5_167 + 1_212;
const MAY_GROW = 5_000;
// Everything the 3D city brings with it: Three.js, the scene and the model.
// A street of seven buildings adds about 7 KB of model (2026-12-25: 225,902
// with Station Street), and Beacon Street's six, which have more stone and
// tile in them, 9 KB (2026-12-25: 234,974 with both). Watch Corners' seven added 8 KB
// (2026-12-25: 243,339 with them), and the Cornerstone church 1.4 KB
// (2026-12-25: 244,698 with it). Crossroads' four added 3.9 KB (2026-12-26: 248,580
// with them).
const SCENE = 249_600;
// What a visitor to the second city downloads for its 3D, on the way there.
const SECOND_CITY = 90_000;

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
      BEFORE + MAY_GROW,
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
    first.forEach((src) =>
      expect(readFileSync(`out${src}`, "utf8")).not.toContain(
        "Certificate Manager",
      ),
    );
  });
});
