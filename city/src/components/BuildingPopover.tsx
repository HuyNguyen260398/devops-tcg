"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { Viewport } from "@/lib/camera";
import type { ScreenPoint } from "@/lib/iso";
import { placePopover, popoverWidth, type PopoverMode } from "@/lib/popover";

interface BuildingPopoverProps {
  // The top middle of the building's label, on screen.
  readonly anchor: ScreenPoint;
  // The building's lowest point, on screen.
  readonly ground: ScreenPoint;
  readonly map: Viewport;
  readonly wide: boolean;
  // Half the building's width, on screen.
  readonly reach?: number;
  readonly mode?: PopoverMode;
  // The camera is gliding: the card glides with it, on the same curve.
  readonly flying: boolean;
  // The card's content changed: measure it again.
  readonly contentKey: string;
  // The height the card's content would take uncapped, as last measured.
  readonly natural: number;
  readonly onMeasure: (height: number) => void;
  readonly children: ReactNode;
}

// What the card's content would take with no cap: every part at its own
// height, and the scrolling body at the height of everything inside it.
function naturalHeight(card: HTMLElement): number {
  const frame = card.offsetHeight - card.clientHeight;
  const article = card.firstElementChild;
  if (!article) return frame;
  let total = frame;
  for (const part of Array.from(article.children)) {
    const element = part as HTMLElement;
    total += element.offsetHeight + element.scrollHeight - element.clientHeight;
  }
  return total;
}

// The open building's card, hanging above the building with a tail pointing
// down at its label, or below it when there is no room above; one being read
// takes more of the map (lib/popover.ts, PopoverMode). It is placed
// from the camera, so it follows the building as the map pans and zooms.
export function BuildingPopover({
  anchor,
  ground,
  map,
  wide,
  reach,
  mode = "hang",
  flying,
  contentKey,
  natural,
  onMeasure,
  children,
}: BuildingPopoverProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const onMeasureRef = useRef(onMeasure);
  onMeasureRef.current = onMeasure;

  // Measured before paint whenever the content changes, and again whenever a
  // part of it resizes (the sketch loading, the stepper moving on).
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const measure = () => onMeasureRef.current(naturalHeight(card));
    measure();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    const article = card.firstElementChild;
    for (const part of Array.from(article?.children ?? [])) {
      observer.observe(part);
      for (const inner of Array.from(part.children)) observer.observe(inner);
    }
    return () => observer.disconnect();
  }, [contentKey]);

  const width = popoverWidth(map, wide, mode);
  const place = placePopover({
    anchor,
    ground,
    map,
    reach,
    mode,
    card: { width, natural },
  });

  return (
    <div
      className="building-popover"
      data-side={place.side}
      data-flying={flying ? "" : undefined}
      style={{
        width,
        transform: `translate(${place.left}px, ${place.top}px)`,
      }}
    >
      <div
        ref={cardRef}
        className="building-popover-card"
        style={{ maxHeight: place.maxHeight }}
      >
        {children}
      </div>
      {place.tail === null ? null : (
        <span
          className="building-popover-tail"
          aria-hidden="true"
          data-testid="popover-tail"
          style={{ left: place.tail }}
        />
      )}
    </div>
  );
}
