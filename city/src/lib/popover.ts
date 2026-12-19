import type { Viewport } from "./camera";
import type { ScreenPoint } from "./iso";

// Where a building's card sits on screen, all in the map's own pixels.
// The card hangs above the building's label with a tail pointing down at it,
// flips below the building when there is no room above, and never leaves the
// map: a building panned out of view keeps its card, without the tail.

// Between the card and the point its tail touches: the tail's length.
export const POPOVER_GAP = 18;
// Kept clear at the map's sides and bottom.
export const POPOVER_MARGIN = 10;
// Kept clear at the map's top.
export const POPOVER_TOP = 12;
// The tail stays this far from the card's sides, clear of its rounded corners.
export const TAIL_REACH = 24;
// The least height a card is ever capped to, however little room is left.
export const MIN_ROOM = 160;
// A wide screen's card.
export const POPOVER_WIDTH = 380;

export type PopoverSide = "above" | "below";

export interface PopoverPlacement {
  readonly left: number;
  readonly top: number;
  readonly maxHeight: number;
  readonly side: PopoverSide;
  // The tail's x from the card's left edge, or null when it cannot reach.
  readonly tail: number | null;
}

export interface PopoverInput {
  // The top middle of the building's label, which the tail points down at.
  readonly anchor: ScreenPoint;
  // The building's lowest point, which a card flipped below hangs from.
  readonly ground: ScreenPoint;
  readonly map: Viewport;
  // The card's width and the height its content would take uncapped.
  readonly card: { readonly width: number; readonly natural: number };
}

export const popoverWidth = (map: Viewport, wide: boolean): number =>
  wide
    ? Math.min(POPOVER_WIDTH, map.width - POPOVER_MARGIN * 2)
    : map.width - POPOVER_MARGIN * 2;

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(Math.max(min, max), value));

export function placePopover({
  anchor,
  ground,
  map,
  card,
}: PopoverInput): PopoverPlacement {
  const roomAbove = anchor.y - POPOVER_GAP - POPOVER_TOP;
  const roomBelow = map.height - POPOVER_MARGIN - (ground.y + POPOVER_GAP);

  const side: PopoverSide =
    card.natural <= roomAbove
      ? "above"
      : card.natural <= roomBelow
        ? "below"
        : roomAbove >= roomBelow
          ? "above"
          : "below";

  const maxHeight = clamp(
    side === "above" ? roomAbove : roomBelow,
    MIN_ROOM,
    map.height - POPOVER_TOP - POPOVER_MARGIN,
  );
  const height = Math.min(card.natural, maxHeight);

  const wantTop =
    side === "above" ? anchor.y - POPOVER_GAP - height : ground.y + POPOVER_GAP;
  const top = clamp(wantTop, POPOVER_TOP, map.height - POPOVER_MARGIN - height);
  const left = clamp(
    anchor.x - card.width / 2,
    POPOVER_MARGIN,
    map.width - POPOVER_MARGIN - card.width,
  );

  const tailX = anchor.x - left;
  const reaches =
    Math.abs(top - wantTop) < 0.5 &&
    tailX >= TAIL_REACH &&
    tailX <= card.width - TAIL_REACH;

  return { left, top, maxHeight, side, tail: reaches ? tailX : null };
}
