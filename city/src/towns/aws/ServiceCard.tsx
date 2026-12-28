import { useEffect, useId, useRef } from "react";
import { lent } from "@/towns/lent";
import type { TownBuilding } from "@/towns/town";
import type { ServiceBuilding } from "./town";

const { PanelHeader, PanelTour } = lent;

interface ServiceCardProps {
  readonly building: TownBuilding;
  readonly previous: TownBuilding;
  readonly next: TownBuilding;
  readonly onClose: () => void;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
}

// A service's card, for now its name and its quarter.
export function ServiceCard({
  building,
  previous,
  next,
  onClose,
  onPrevious,
  onNext,
}: ServiceCardProps) {
  const { id, title, group, closed } = building as ServiceBuilding;
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), [id]);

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
        title={title}
        note={closed ? "No longer open to new customers." : undefined}
        onClose={onClose}
      />
      <footer className="building-panel-footer flex flex-wrap gap-2 px-5 py-3">
        <PanelTour
          group={group.title}
          previous={previous.title}
          next={next.title}
          onPrevious={onPrevious}
          onNext={onNext}
        />
      </footer>
    </article>
  );
}
