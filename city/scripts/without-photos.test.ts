// @vitest-environment node
import { readFileSync } from "node:fs";
import { conceptCards } from "@devops/concepts";
import { transformSync } from "esbuild";
import { describe, expect, it } from "vitest";
import withoutPhotos from "./without-photos.mjs";

const SOURCE = "../packages/concepts/src/conceptCards.ts";

describe("the card data the city ships", () => {
  const before = readFileSync(SOURCE, "utf8");
  const after = withoutPhotos(before);

  it("has none of the photographs, and all of the drawings", () => {
    expect(before.match(/\.webp"/g)).toHaveLength(conceptCards.length);
    expect(after).not.toContain(".webp");
    expect(after.match(/-sketch\.svg"/g)).toHaveLength(conceptCards.length);
  });

  it("has no card numbers, which only the deck prints", () => {
    expect(before.match(/cardNumber/g)).toHaveLength(conceptCards.length);
    expect(after).not.toContain("cardNumber");
    expect(() =>
      withoutPhotos(before.replace("cardNumber:", '"cardNumber":')),
    ).toThrow("number");
  });

  it("loses nothing else", () => {
    const { code } = transformSync(after, { loader: "ts", format: "cjs" });
    const module = { exports: {} as { conceptCards: unknown } };
    new Function("module", code)(module);
    expect(module.exports.conceptCards).toEqual(
      conceptCards.map(({ cardNumber: _, ...card }) => ({
        ...card,
        image: { sketch: card.image.sketch },
      })),
    );
  });

  it("stops the build when a card is written another way", () => {
    expect(() => withoutPhotos(before.replace(".webp", ".avif"))).toThrow(
      "photograph",
    );
  });
});
