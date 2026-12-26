"use client";

import {
  useId,
  useMemo,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { conceptCards } from "@devops/concepts";
import { conceptFor, pathFor } from "@/data/placements";
import { searchDirectory } from "@/lib/directory";

interface DirectoryProps {
  readonly selectedId: string | null;
  readonly onChoose: (id: string) => void;
  readonly autoFocusSearch?: boolean;
}

// Every building as a plain list, by district, with a search over it. This is
// the way round the map for anyone who would rather not pan one, and the
// route a screen reader takes.
export function Directory({
  selectedId,
  onChoose,
  autoFocusSearch = false,
}: DirectoryProps) {
  const [query, setQuery] = useState("");
  const searchId = useId();
  const countId = useId();

  const groups = useMemo(() => searchDirectory(query), [query]);
  const count = groups.reduce(
    (sum, { placements }) => sum + placements.length,
    0,
  );

  // Enter, or the phone keyboard's Go, opens the best match.
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (query.trim() && groups.length > 0) {
      onChoose(groups[0].placements[0].conceptId);
    }
  };

  const choose = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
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
          placeholder="dns, gateway, cache…"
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
          {count === conceptCards.length
            ? `${conceptCards.length} buildings`
            : `${count} of ${conceptCards.length} buildings`}
        </p>
      </form>
      <nav
        aria-label="Buildings by district"
        className="min-h-0 flex-1 overflow-y-auto p-3"
      >
        {groups.length === 0 ? (
          <p className="text-sm text-ink-soft">
            Nothing matches “{query.trim()}”.
          </p>
        ) : (
          groups.map(({ district, placements }) => (
            <section key={district.id} className="mb-4">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full border border-outline"
                  style={{ background: `var(--${district.colorToken})` }}
                />
                {district.title}
              </h2>
              <p className="mb-1.5 text-xs text-ink-soft">{district.topic}</p>
              <ul>
                {placements.map((placement) => {
                  const concept = conceptFor(placement);
                  return (
                    <li key={concept.id}>
                      <a
                        href={pathFor(concept.id)}
                        onClick={(event) => choose(event, concept.id)}
                        aria-current={
                          concept.id === selectedId ? "page" : undefined
                        }
                        className="directory-link flex min-h-[44px] flex-col justify-center rounded-lg px-2"
                      >
                        <span className="text-sm font-bold">
                          {concept.title}
                        </span>
                        <span className="text-xs text-ink-soft">
                          {placement.landmark}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </nav>
    </div>
  );
}
