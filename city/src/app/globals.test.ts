import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(__dirname, "globals.css"), "utf8");

const token = (name: string): string => {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"));
  if (!match) throw new Error(`--${name} is not a hex token`);
  return match[1];
};

// WCAG relative luminance and contrast ratio, so an art fill always holds
// its outline.
const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const HARBOUR_TOKENS = [
  "wall",
  "trim",
  "accent",
  "wood",
  "stone",
  "sea",
  "sea-deep",
] as const;

const VILLAGE_TOKENS = [
  "earth",
  "roof",
  "timber",
  "canvas",
  "stone",
  "tea",
] as const;

const QUAY_TOKENS = [
  "brick",
  "roof",
  "trim",
  "shutter",
  "timber",
  "sail",
  "canal",
] as const;

const RELAY_TOKENS = [
  "adobe",
  "clay",
  "tile",
  "lapis",
  "timber",
  "cloth",
  "water",
  "road",
] as const;

const MEDINA_TOKENS = [
  "plaster",
  "earth",
  "zellige",
  "blue",
  "cedar",
  "brass",
  "lime",
  "water",
] as const;

const CASTLE_TOKENS = [
  "plaster",
  "roof",
  "stone",
  "timber",
  "vermilion",
  "gold",
  "water",
  "indigo",
  "pine",
] as const;

describe("global styles", () => {
  it.each(CASTLE_TOKENS)(
    "keeps the outline readable on --castle-%s",
    (name) => {
      expect(
        contrast(token(`castle-${name}`), token("outline")),
      ).toBeGreaterThanOrEqual(3);
    },
  );

  it.each(MEDINA_TOKENS)(
    "keeps the outline readable on --medina-%s",
    (name) => {
      expect(
        contrast(token(`medina-${name}`), token("outline")),
      ).toBeGreaterThanOrEqual(3);
    },
  );

  it.each(RELAY_TOKENS)("keeps the outline readable on --relay-%s", (name) => {
    expect(
      contrast(token(`relay-${name}`), token("outline")),
    ).toBeGreaterThanOrEqual(3);
  });

  it.each(QUAY_TOKENS)("keeps the outline readable on --quay-%s", (name) => {
    expect(
      contrast(token(`quay-${name}`), token("outline")),
    ).toBeGreaterThanOrEqual(3);
  });

  it.each(VILLAGE_TOKENS)(
    "keeps the outline readable on --village-%s",
    (name) => {
      expect(
        contrast(token(`village-${name}`), token("outline")),
      ).toBeGreaterThanOrEqual(3);
    },
  );

  it.each(HARBOUR_TOKENS)(
    "keeps the outline readable on --harbour-%s",
    (name) => {
      expect(
        contrast(token(`harbour-${name}`), token("outline")),
      ).toBeGreaterThanOrEqual(3);
    },
  );

  it("fetches nothing from another host", () => {
    expect(css).not.toMatch(/url\(\s*["']?(https?:)?\/\//);
    expect(css).not.toMatch(/@import\s+["']?https?:/);
  });

  it("serves the font from the site's own folder", () => {
    expect(css).toContain('url("/fonts/jetbrains-mono-400.woff2")');
  });
});
