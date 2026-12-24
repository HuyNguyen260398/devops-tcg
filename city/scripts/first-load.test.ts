import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Reads the built site, so it is skipped until `pnpm build` has run.
const PAGE = "out/index.html";
const built = existsSync(PAGE);

export const firstScripts = (html: string): string[] => [
  ...new Set(
    [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(([, src]) => src),
  ),
];

describe.skipIf(!built)("what the first page loads (needs a build)", () => {
  it("leaves Three.js out", () => {
    const scripts = firstScripts(readFileSync(PAGE, "utf8"));
    expect(scripts.length).toBeGreaterThan(3);
    for (const src of scripts) {
      expect(
        readFileSync(`out${src}`, "utf8").includes("WebGLRenderer"),
        src,
      ).toBe(false);
    }
  });
});
