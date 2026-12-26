import {
  conceptCards,
  filterCards,
  type ConceptCardData,
} from "@devops/concepts";
import { districts, type District } from "@/data/districts";
import { conceptFor, placementsIn, type Placement } from "@/data/placements";

export interface DirectoryGroup {
  readonly district: District;
  readonly placements: readonly Placement[];
}

// How well a card answers what was typed, best first: its title, a word of its
// title, the start of its title, the start of a word in it, anywhere in it, a keyword, and last
// the words of its definition.
export const matchRank = (
  { title, keywords }: Pick<ConceptCardData, "title" | "keywords">,
  query: string,
): number => {
  const wanted = query.trim().toLowerCase().split(/\s+/).join(" ");
  const name = title.toLowerCase();
  const words = name.split(/[^a-z0-9]+/);
  if (name === wanted) return 0;
  if (words.includes(wanted)) return 1;
  if (name.startsWith(wanted)) return 2;
  if (words.some((word) => word.startsWith(wanted))) return 3;
  if (name.includes(wanted)) return 4;
  if (keywords.some((keyword) => keyword.toLowerCase().includes(wanted)))
    return 5;
  return 6;
};

// Every building by district, in the city's own order. With a search, only
// what matches, and the best match first: buildings in their district, and
// districts by the best building each has.
export const searchDirectory = (query: string): readonly DirectoryGroup[] => {
  const matching = new Set(
    filterCards(conceptCards, { query, type: null }).map(({ id }) => id),
  );
  const groups = districts
    .map((district) => ({
      district,
      placements: placementsIn(district.id).filter(({ conceptId }) =>
        matching.has(conceptId),
      ),
    }))
    .filter(({ placements }) => placements.length > 0);
  if (query.trim() === "") return groups;

  const rank = (placement: Placement) =>
    matchRank(conceptFor(placement), query);
  return groups
    .map(({ district, placements }) => ({
      district,
      placements: [...placements].sort((a, b) => rank(a) - rank(b)),
    }))
    .sort((a, b) => rank(a.placements[0]) - rank(b.placements[0]));
};
