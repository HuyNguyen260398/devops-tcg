"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
  type RefObject,
} from "react";
import type { ConceptCardData } from "@devops/concepts";
import type { District } from "@/data/districts";
import type { Placement } from "@/data/placements";
import { HowItWorksStepper } from "./HowItWorksStepper";

interface BuildingPanelProps {
  readonly concept: ConceptCardData;
  readonly placement: Placement;
  readonly district: District;
  readonly previous: ConceptCardData;
  readonly next: ConceptCardData;
  readonly onClose: () => void;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  // A peek (definition and keywords) until the reader asks to read more.
  readonly expanded?: boolean;
  readonly onToggleExpanded?: () => void;
  // After all the rest of it.
  readonly after?: ReactNode;
  // Move focus to the heading when the panel opens or changes building, so a
  // screen reader starts reading it. The phone's sheet leaves this to Dialog.
  readonly focusOnOpen?: boolean;
}

export function BuildingPanel({
  concept,
  placement,
  district,
  previous,
  next,
  onClose,
  onPrevious,
  onNext,
  expanded = false,
  onToggleExpanded,
  after,
  focusOnOpen = false,
}: BuildingPanelProps) {
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const readingMore = useRef(false);

  useEffect(() => {
    if (focusOnOpen) headingRef.current?.focus();
  }, [concept.id, focusOnOpen]);

  return (
    <article
      className="building-panel flex min-h-0 flex-col"
      aria-labelledby={titleId}
      data-concept={concept.id}
    >
      <PanelHeader
        titleId={titleId}
        headingRef={headingRef}
        group={district.title}
        colour={`var(--${district.colorToken})`}
        title={concept.title}
        note={placement.landmark}
        onClose={onClose}
      />

      <PanelBody
        id={concept.id}
        titleId={titleId}
        title={concept.title}
        text={concept}
        expanded={expanded}
        readingMore={readingMore}
        picture={<SketchPlate key={concept.id} image={concept.image.sketch} />}
        after={after}
      />

      {/* Outside the scrolling body, so it is always in reach. A narrow
          screen has one row for it all: the neighbours are arrows there, and
          only a screen reader hears their names. */}
      <footer className="building-panel-footer flex flex-wrap gap-2 border-t-chunky border-outline px-5 py-3">
        <ReadMore
          titleId={titleId}
          expanded={expanded}
          readingMore={readingMore}
          onToggle={onToggleExpanded}
        />
        {/* A building alone in its district has nowhere to go on to. */}
        {next.id === concept.id ? null : (
          <PanelTour
            group={district.title}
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

// What the card says, which scrolls when there is more than fits.
export function PanelBody({
  id,
  titleId,
  title,
  text,
  waiting,
  before,
  expanded,
  readingMore,
  picture,
  after,
}: {
  readonly id: string;
  readonly titleId: string;
  readonly title: string;
  // Null while it is on its way, with what to show meanwhile. The body stays,
  // so whoever scrolls or measures it need not know.
  readonly text: Pick<
    ConceptCardData,
    "definition" | "keywords" | "components" | "howItWorks"
  > | null;
  readonly waiting?: ReactNode;
  readonly before?: ReactNode;
  readonly expanded: boolean;
  // Set by the reader's own Read more, so the sections it adds are scrolled
  // into view; a card that opens already expanded starts at the top.
  readonly readingMore: MutableRefObject<boolean>;
  // Before the components.
  readonly picture?: ReactNode;
  // After how it works.
  readonly after?: ReactNode;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded || !readingMore.current) return;
    readingMore.current = false;
    const body = bodyRef.current;
    const more = moreRef.current;
    if (!body || !more) return;
    const still = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    body.scrollTo?.({
      top: more.offsetTop - body.offsetTop - 16,
      behavior: still ? "auto" : "smooth",
    });
  }, [expanded, readingMore]);

  // Another building's card starts from its top.
  useEffect(() => {
    bodyRef.current?.scrollTo?.({ top: 0 });
  }, [id]);

  // A tab stop, or the arrow keys could not scroll it: a peek has nothing
  // inside it to focus.
  return (
    <div
      ref={bodyRef}
      role="group"
      aria-label={`About ${title}`}
      tabIndex={0}
      className="building-panel-body min-h-0 space-y-5 overflow-y-auto px-5 py-4"
    >
      {before}
      {text ? (
        <>
          {" "}
          <p className="text-sm leading-6">{text.definition}</p>
          <section aria-labelledby={`${titleId}-keywords`}>
            <h3 id={`${titleId}-keywords`} className="panel-heading">
              Keywords
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {text.keywords.map((keyword) => (
                <li
                  key={keyword}
                  className="keyword rounded-full border-chunky border-outline px-2.5 py-0.5 text-xs"
                >
                  {keyword}
                </li>
              ))}
            </ul>
          </section>
          {expanded ? (
            <div
              ref={moreRef}
              id={`${titleId}-more`}
              className="panel-more space-y-5"
            >
              {picture}

              <section aria-labelledby={`${titleId}-components`}>
                <h3 id={`${titleId}-components`} className="panel-heading">
                  Components
                </h3>
                <dl className="space-y-2">
                  {text.components.map((component) => (
                    <div
                      key={component.name}
                      className="rounded-xl border-chunky border-outline bg-paper px-3 py-2"
                    >
                      <dt className="text-sm font-bold">{component.name}</dt>
                      <dd className="mt-0.5 text-xs leading-5 text-ink-soft">
                        {component.description}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section aria-labelledby={`${titleId}-flow`}>
                <h3 id={`${titleId}-flow`} className="panel-heading">
                  How it works
                </h3>
                <HowItWorksStepper key={id} steps={text.howItWorks} />
              </section>
              {after}
            </div>
          ) : null}
        </>
      ) : (
        waiting
      )}{" "}
    </div>
  );
}

export function ReadMore({
  titleId,
  expanded,
  readingMore,
  onToggle,
}: {
  readonly titleId: string;
  readonly expanded: boolean;
  readonly readingMore: MutableRefObject<boolean>;
  readonly onToggle?: () => void;
}) {
  return (
    <button
      type="button"
      className="sticker-button min-w-0 flex-1 lg:basis-full"
      aria-expanded={expanded}
      aria-controls={`${titleId}-more`}
      onClick={() => {
        readingMore.current = !expanded;
        onToggle?.();
      }}
    >
      {expanded ? "Show less" : "Read more"}
    </button>
  );
}

// The top of any building's card: its district, its name and the way out.
export function PanelHeader({
  titleId,
  headingRef,
  group,
  colour,
  title,
  note,
  onClose,
}: {
  readonly titleId: string;
  readonly headingRef: RefObject<HTMLHeadingElement>;
  readonly group: string;
  // A CSS colour.
  readonly colour: string;
  readonly title: string;
  readonly note?: ReactNode;
  readonly onClose: () => void;
}) {
  return (
    <header className="building-panel-header flex items-start gap-3 border-b-chunky border-outline px-5 pb-3 pt-4">
      <div className="min-w-0 flex-1">
        <p className="district-chip mb-2 inline-flex items-center gap-2 rounded-full border-chunky border-outline px-2.5 py-0.5 text-xs font-bold">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full border border-outline"
            style={{ background: colour }}
          />
          {group}
        </p>
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold leading-tight focus:outline-none"
        >
          {title}
        </h2>
        {note ? (
          <p className="landmark mt-1 text-xs text-ink-soft">{note}</p>
        ) : null}
      </div>
      <button
        type="button"
        className="map-button shrink-0"
        aria-label="Close"
        onClick={onClose}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      </button>
    </header>
  );
}

// The neighbours in the same district, at the foot of the card.
export function PanelTour({
  group,
  previous,
  next,
  onPrevious,
  onNext,
}: {
  readonly group: string;
  readonly previous: string;
  readonly next: string;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
}) {
  return (
    <nav
      aria-label={`More in ${group}`}
      className="flex min-w-0 gap-2 lg:basis-full"
    >
      <TourButton onClick={onPrevious}>
        ← <TourTitle>{previous}</TourTitle>
      </TourButton>
      <TourButton onClick={onNext}>
        <TourTitle>{next}</TourTitle> →
      </TourButton>
    </nav>
  );
}

function TourButton({
  onClick,
  children,
}: {
  readonly onClick: () => void;
  readonly children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="sticker-button relative min-w-[3.25rem] truncate lg:min-w-0 lg:flex-1"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

const TourTitle = ({ children }: { readonly children: string }) => (
  <span className="sr-only lg:not-sr-only">{children}</span>
);

// The card's line drawing, framed like a blueprint plate. A drawing that fails
// to load takes its frame with it, so the definition simply moves up.
function SketchPlate({
  image,
}: {
  readonly image: ConceptCardData["image"]["sketch"];
}) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <figure className="sketch-plate">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        alt={image.alt}
        width={278}
        height={220}
        decoding="async"
        onError={() => setFailed(true)}
      />
    </figure>
  );
}
