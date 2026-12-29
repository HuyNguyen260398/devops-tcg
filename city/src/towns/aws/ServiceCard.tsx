import { useEffect, useId, useRef } from "react";
import { lent } from "@/towns/lent";
import type { TownBuilding } from "@/towns/town";
import { CHECKED, noteFor } from "./cards";
import { Across } from "./Across";
import { NameWithLogo } from "./Logo";
import type { ServiceBuilding } from "./town";
import { useServiceText } from "./useServiceText";

const { PanelBody, PanelHeader, PanelTour, ReadMore } = lent;

interface ServiceCardProps {
  readonly building: TownBuilding;
  readonly previous: TownBuilding;
  readonly next: TownBuilding;
  readonly onClose: () => void;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  readonly expanded: boolean;
  readonly onToggleExpanded: () => void;
  // Opens a building of either city.
  readonly onChoose: (id: string) => void;
}

// A service's card, laid out as DevOps City's are. Its name and quarter are
// known, and its text follows.
export function ServiceCard({
  building,
  previous,
  next,
  onClose,
  onPrevious,
  onNext,
  expanded,
  onToggleExpanded,
  onChoose,
}: ServiceCardProps) {
  const { id, title, group, closed } = building as ServiceBuilding;
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const readingMore = useRef(false);
  useEffect(() => headingRef.current?.focus(), [id]);
  const state = useServiceText(building);
  const text = state.status === "ready" ? state.text : null;
  const note = noteFor({ closed, ...text }, new Date());

  return (
    <article
      className="building-panel flex min-h-0 flex-col"
      aria-labelledby={titleId}
    >
      <PanelHeader
        titleId={titleId}
        headingRef={headingRef}
        group={group.title}
        colour={group.colour}
        // A new one each time, or the last service's logo stays until this
        // one's is there.
        title={<NameWithLogo key={id} id={id} name={title} />}
        // Its line is there from the start, or the card would grow.
        note={text?.name ?? "\u00a0"}
        onClose={onClose}
      />
      <PanelBody
        id={id}
        titleId={titleId}
        title={title}
        text={text}
        before={
          <>
            {note ? <p className="card-note">{note}</p> : null}
            {CHECKED.has(group.id) ? null : (
              <p className="text-xs text-ink-soft">
                Not yet checked against Amazon’s pages.
              </p>
            )}
          </>
        }
        waiting={
          <div className="card-waiting" aria-live="polite">
            {state.status === "failed" ? (
              <>
                <p className="mb-3 text-sm">This card’s text could not load.</p>
                <button
                  type="button"
                  className="sticker-button"
                  onClick={() => {
                    // This button is about to go.
                    headingRef.current?.focus();
                    state.retry();
                  }}
                >
                  Try again
                </button>
              </>
            ) : (
              <p className="text-sm text-ink-soft">Loading…</p>
            )}
          </div>
        }
        expanded={expanded}
        readingMore={readingMore}
        after={
          <>
            <Across id={id} onChoose={onChoose} />
            {text ? (
              <a
                className="sticker-button flex items-center justify-center text-center"
                href={text.url}
                rel="noreferrer"
              >
                Amazon’s page for {title}
              </a>
            ) : null}
          </>
        }
      />
      <footer className="building-panel-footer flex flex-wrap gap-2 border-t-chunky border-outline px-5 py-3">
        <ReadMore
          titleId={titleId}
          expanded={expanded}
          readingMore={readingMore}
          onToggle={onToggleExpanded}
        />
        {next.id === id ? null : (
          <PanelTour
            group={group.title}
            previous={previous.title}
            next={next.title}
            onPrevious={onPrevious}
            onNext={onNext}
          />
        )}
      </footer>
    </article>
  );
}
