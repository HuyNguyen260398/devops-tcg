"use client";

import {
  useId,
  useMemo,
  useState,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { conceptCards } from "@devops/concepts";
import { conceptFor, pathFor } from "@/data/placements";
import { searchDirectory } from "@/lib/directory";

export interface DirectoryProps {
  readonly selectedId: string | null;
  readonly onChoose: (id: string) => void;
  readonly autoFocusSearch?: boolean;
  // Above the search: the way to another city's list.
  readonly switcher?: ReactNode;
}

export interface ListedGroup {
  readonly id: string;
  readonly title: string;
  readonly topic?: string;
  // A CSS colour.
  readonly colour: string;
  readonly buildings: readonly {
    readonly id: string;
    readonly title: string;
    readonly note?: string;
    // Its own page, if it has one.
    readonly href?: string;
  }[];
}

const devopsGroups = (query: string): ListedGroup[] =>
  searchDirectory(query).map(({ district, placements }) => ({
    id: district.id,
    title: district.title,
    topic: district.topic,
    colour: `var(--${district.colorToken})`,
    buildings: placements.map((placement) => {
      const { id, title } = conceptFor(placement);
      return { id, title, note: placement.landmark, href: pathFor(id) };
    }),
  }));

// What a city's list holds.
export interface Listing {
  readonly search: (query: string) => readonly ListedGroup[];
  readonly total: number;
  readonly label: string;
  readonly examples: string;
  // The last line under the list.
  readonly foot?: string;
}

export const devopsListing: Listing = {
  search: devopsGroups,
  total: conceptCards.length,
  label: "Buildings by district",
  examples: "dns, gateway, cache…",
};

export const Directory = (props: DirectoryProps) => (
  <BuildingList {...props} {...devopsListing} />
);

// Every building of a city as a plain list, by district, with a search over
// it. This is the way round the map for anyone who would rather not pan one,
// and the route a screen reader takes.
export function BuildingList({
  selectedId,
  onChoose,
  autoFocusSearch = false,
  switcher,
  search,
  total,
  label,
  examples,
  foot,
}: DirectoryProps & Listing) {
  const [query, setQuery] = useState("");
  const searchId = useId();
  const countId = useId();

  const groups = useMemo(() => search(query), [search, query]);
  const count = groups.reduce(
    (sum, { buildings }) => sum + buildings.length,
    0,
  );

  // Enter, or the phone keyboard's Go, opens the best match.
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (query.trim() && groups.length > 0) {
      onChoose(groups[0].buildings[0].id);
    }
  };

  const choose = (event: MouseEvent, id: string) => {
    // A plain click opens the building in place; a modified click is left to
    // the browser, so the link still opens in a new tab.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onChoose(id);
  };

  return (
    <div className="directory flex h-full flex-col">
      {switcher}
      <form
        role="search"
        className="border-b-chunky border-outline p-3"
        onSubmit={onSubmit}
      >
        <label htmlFor={searchId} className="panel-heading block">
          Find a building
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={examples}
          aria-describedby={countId}
          autoComplete="off"
          enterKeyHint="go"
          spellCheck={false}
          // The phone's sheet opens on the field; the desktop rail does not
          // steal focus from the map.
          autoFocus={autoFocusSearch}
          className="search-field w-full rounded-xl border-chunky border-outline bg-paper px-3"
        />
        <p
          id={countId}
          className="mt-2 text-xs text-ink-soft"
          aria-live="polite"
        >
          {count === total
            ? `${total} buildings`
            : `${count} of ${total} buildings`}
        </p>
      </form>
      <nav
        // Another city's list starts at its top.
        key={label}
        aria-label={label}
        className="min-h-0 flex-1 overflow-y-auto p-3"
      >
        {groups.length === 0 ? (
          <p className="text-sm text-ink-soft">
            Nothing matches “{query.trim()}”.
          </p>
        ) : (
          groups.map(({ id, title, topic, colour, buildings }) => (
            <section key={id} className="mb-4">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full border border-outline"
                  style={{ background: colour }}
                />
                {title}
              </h2>
              {topic ? (
                <p className="mb-1.5 text-xs text-ink-soft">{topic}</p>
              ) : null}
              <ul>
                {buildings.map(({ id, title, note, href }) => {
                  const Item = href ? "a" : "button";
                  return (
                    <li key={id}>
                      <Item
                        href={href}
                        type={href ? undefined : "button"}
                        onClick={(event: MouseEvent) => choose(event, id)}
                        aria-current={id === selectedId ? "page" : undefined}
                        className="directory-link flex w-full min-h-[44px] flex-col justify-center rounded-lg px-2 text-left"
                      >
                        <span className="text-sm font-bold">{title}</span>
                        {note ? (
                          <span className="text-xs text-ink-soft">{note}</span>
                        ) : null}
                      </Item>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
        {foot ? <p className="text-xs text-ink-soft">{foot}</p> : null}
      </nav>
    </div>
  );
}
