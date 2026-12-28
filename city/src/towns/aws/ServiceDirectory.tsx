import { useEffect, useMemo, useState } from "react";
import type { DirectoryProps, Listing } from "@/components/Directory";
import { lent } from "@/towns/lent";
import type { TownId } from "@/towns/town";
import { loadAws } from "./far";
import { AWS_NAME } from "./place";
import { QUARTERS, type Quarter, type Service } from "./services";

const { BuildingList, devops, devopsListing, matchRank } = lent;

const TOTAL = QUARTERS.reduce((sum, { services }) => sum + services.length, 0);

// What else each service can be found by. They come once its list is open
// (scripts/cards.mjs), and until then names have to do.
export type Keywords = Readonly<Record<string, readonly string[]>>;
const NONE: Keywords = {};
let kept: Promise<Keywords> | null = null;
export const forgetKeywords = () => {
  kept = null;
};
const fetchKeywords = async (): Promise<Keywords> => {
  const response = await fetch("/towns/aws/cards/keywords.json");
  if (!response.ok) throw new Error(`keywords.json: ${response.status}`);
  return response.json();
};
const loadKeywords = () => {
  kept ??= fetchKeywords().catch((error) => {
    // So that the next try is a new one.
    kept = null;
    throw error;
  });
  return kept;
};

// The services that have every word typed in their name, their quarter's or
// their keywords.
// The best match comes first, and its quarter with it.
export const searchServices = (
  query: string,
  keywords: Keywords = NONE,
): readonly {
  readonly quarter: Quarter;
  readonly services: readonly Service[];
}[] => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const wordsOf = ({ id }: Service) => keywords[id] ?? [];
  const rank = (service: Service) =>
    words.length
      ? matchRank({ title: service.name, keywords: wordsOf(service) }, query)
      : 0;
  return QUARTERS.map((quarter) => ({
    quarter,
    services: quarter.services
      .filter((service) => {
        const text = [service.name, quarter.title, ...wordsOf(service)]
          .join(" ")
          .toLowerCase();
        return words.every((word) => text.includes(word));
      })
      .sort((a, b) => rank(a) - rank(b)),
  }))
    .filter(({ services }) => services.length > 0)
    .sort((a, b) => rank(a.services[0]) - rank(b.services[0]));
};

const groups = (query: string, keywords: Keywords) =>
  searchServices(query, keywords).map(
    ({ quarter: { id, title, colour }, services }) => ({
      id,
      title,
      colour,
      buildings: services.map(({ id, name }) => ({
        id,
        title: name,
        href: `/${id}/`,
      })),
    }),
  );

const awsListing: Omit<Listing, "search"> = {
  total: TOTAL,
  label: "Services by quarter",
  examples: "s3, lambda, queue…",
  foot: `${AWS_NAME} is not affiliated with Amazon.`,
};

// Either city's list, starting with the one the visitor is in. It is one
// component for both, so changing lists keeps the focus and what was typed.
export function Directories({
  town,
  ...props
}: Omit<DirectoryProps, "switcher"> & { readonly town: TownId }) {
  const [shown, show] = useState(town);
  const [keywords, setKeywords] = useState(NONE);
  useEffect(() => {
    if (shown !== "aws") return;
    let live = true;
    loadKeywords().then(
      (found) => live && setKeywords(found),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [shown]);
  const listing = useMemo(
    () =>
      shown === "aws"
        ? {
            ...awsListing,
            search: (query: string) => groups(query, keywords),
          }
        : devopsListing,
    [shown, keywords],
  );
  const cities = [
    { id: "devops", name: devops.name },
    { id: "aws", name: AWS_NAME },
  ] as const;
  return (
    <BuildingList
      {...props}
      {...listing}
      switcher={
        <div className="flex gap-2 px-3 pt-3" role="group" aria-label="City">
          {cities.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              className="city-switch"
              aria-pressed={id === shown}
              onClick={() => {
                show(id);
                // Whoever looks through its list is likely to go there. If
                // this fails, picking a service says so.
                if (id === "aws") void loadAws().catch(() => {});
              }}
            >
              {name}
            </button>
          ))}
        </div>
      }
    />
  );
}
