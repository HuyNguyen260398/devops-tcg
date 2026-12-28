import { conceptCards } from "@devops/concepts";
import { describe, expect, it } from "vitest";
import cards from "./cards.json";
import { RELATED } from "./related";

describe("what the two cities share", () => {
  it("pairs real cards with real services, each card once", () => {
    const concepts = Object.values(RELATED).flat();
    expect(concepts).toHaveLength(18);
    expect(new Set(concepts).size).toBe(18);
    expect(conceptCards.map(({ id }) => id)).toEqual(
      expect.arrayContaining(concepts),
    );
    expect(cards.map(({ id }) => id)).toEqual(
      expect.arrayContaining(Object.keys(RELATED)),
    );
  });
});
