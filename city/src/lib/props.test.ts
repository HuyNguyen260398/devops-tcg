import { describe, expect, it } from "vitest";
import { LOTS, hiddenBehind } from "./lots";
import { PROPS } from "./props";
import { LAMPS } from "./streets";

const trees = PROPS.filter((prop) => prop.kind === "tree");

const inLot = (lot: (typeof LOTS)[number]) =>
  trees.filter(({ tile }) =>
    lot.some(({ col, row }) => col === tile.col && row === tile.row),
  );

describe("the city's props", () => {
  it("gives every park tree a species", () => {
    expect(trees.length).toBeGreaterThan(0);
    for (const tree of trees) {
      expect(["pine", "oak", "lollipop"]).toContain(tree.species);
    }
  });

  it("mixes at least two species in every park with two or more trees", () => {
    for (const lot of LOTS) {
      const planted = inLot(lot);
      if (planted.length < 2) continue;
      expect(new Set(planted.map(({ species }) => species)).size).toBe(
        Math.min(3, planted.length),
      );
    }
  });

  it("keeps every park tree clear of the lamps", () => {
    for (const tree of trees) {
      for (const lamp of LAMPS)
        expect(hiddenBehind(tree.at, lamp.at)).toBe(false);
    }
  });

  it("keeps the four square trees", () => {
    expect(PROPS.filter((prop) => prop.kind === "square-tree")).toHaveLength(4);
  });
});
