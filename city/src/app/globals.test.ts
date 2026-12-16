import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(__dirname, "globals.css"), "utf8");

describe("global styles", () => {
  it("fetches nothing from another host", () => {
    expect(css).not.toMatch(/url\(\s*["']?(https?:)?\/\//);
    expect(css).not.toMatch(/@import\s+["']?https?:/);
  });

  it("serves the font from the site's own folder", () => {
    expect(css).toContain('url("/fonts/jetbrains-mono-400.woff2")');
  });
});
