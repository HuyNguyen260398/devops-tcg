import { conceptCards } from "@devops/concepts";
import { describe, expect, it } from "vitest";
import { districts } from "@/data/districts";
import { matchRank, searchDirectory } from "./directory";

const found = (query: string) =>
  searchDirectory(query).flatMap(({ placements }) =>
    placements.map(({ conceptId }) => conceptId),
  );

describe("searchDirectory", () => {
  it("lists the whole city in its own order until something is typed", () => {
    expect(searchDirectory("  ").map(({ district }) => district.id)).toEqual(
      districts.map(({ id }) => id),
    );
    expect(found("")).toHaveLength(conceptCards.length);
  });

  it("puts a building first when its name is typed in full", () => {
    for (const { id, title } of conceptCards)
      expect(found(title)[0], title).toBe(id);
  });

  it("puts a name before a mention", () => {
    expect(found("ci")[0]).toBe("ci-cd");
    expect(found("cach")[0]).toBe("caching");
  });
});

it("ranks a title over its words, and those over keywords", () => {
  const card = { title: "AWS NAT Gateway", keywords: ["egress"] };
  const ranks = [
    "aws  nat gateway",
    "nat",
    "aws nat",
    "gate",
    "way",
    "egress",
    "zone",
  ];
  expect(ranks.map((query) => matchRank(card, query))).toEqual([
    0, 1, 2, 3, 4, 5, 6,
  ]);
});
