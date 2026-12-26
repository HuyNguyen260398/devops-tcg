import type { Viewport } from "./camera";
import type { ScreenPoint } from "./iso";

// Where a building's card sits on screen, all in the map's own pixels.
// A peek hangs above the building's label with a tail pointing down at it,
// flips below the building when there is no room above, and never leaves the
// map: a building panned out of view keeps its card, without the tail. A card
// that is being read takes the map's height instead (PopoverMode).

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

// Under this height a map (a phone on its side) has no room over a building.
export const SHORT_MAP = 420;

// hang: over the building, its tail on the label.
// fill: the whole height of the map, over the building.
// beside: next to the building, as tall as the map allows.
export type PopoverMode = "hang" | "fill" | "beside";

export const popoverMode = (
  map: Viewport,
  wide: boolean,
  expanded: boolean,
): PopoverMode => {
  if (map.height < SHORT_MAP && map.width >= POPOVER_WIDTH * 1.5)
    return "beside";
  if (!expanded) return "hang";
  return wide ? "beside" : "fill";
};

export type PopoverSide = "above" | "below" | "beside" | "over";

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
  // Half the building's width on screen, which a card beside it keeps off.
  readonly reach?: number;
  readonly mode?: PopoverMode;
  // The card's width and the height its content would take uncapped.
  readonly card: { readonly width: number; readonly natural: number };
}

export const popoverWidth = (
  map: Viewport,
  wide: boolean,
  mode: PopoverMode = "hang",
): number =>
  wide || mode === "beside"
    ? Math.min(POPOVER_WIDTH, map.width - POPOVER_MARGIN * 2)
    : map.width - POPOVER_MARGIN * 2;

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(Math.max(min, max), value));

export function placePopover({
  anchor,
  ground,
  map,
  card,
  reach = 0,
  mode = "hang",
}: PopoverInput): PopoverPlacement {
  if (mode !== "hang") {
    const maxHeight = map.height - POPOVER_TOP - POPOVER_MARGIN;
    const height = Math.min(card.natural, maxHeight);
    const last = map.width - POPOVER_MARGIN - card.width;
    const right = anchor.x + reach + POPOVER_GAP;
    const left = anchor.x - reach - POPOVER_GAP - card.width;
    const beside = right > last && left >= POPOVER_MARGIN ? left : right;
    return {
      left:
        mode === "fill" ? POPOVER_MARGIN : clamp(beside, POPOVER_MARGIN, last),
      top:
        mode === "fill"
          ? POPOVER_TOP
          : clamp(
              (anchor.y + ground.y - height) / 2,
              POPOVER_TOP,
              map.height - POPOVER_MARGIN - height,
            ),
      maxHeight,
      side: mode === "fill" ? "over" : "beside",
      tail: null,
    };
  }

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

// Where the camera puts a building's label for its card: under a hanging one,
// or so that the building and a card beside it stand in the map's middle.
export function flightTarget({
  map,
  card,
  below,
  reach,
  left,
  mode,
}: {
  readonly map: Viewport;
  readonly card: { readonly width: number; readonly natural: number };
  // From the label's top to the building's lowest point, on screen.
  readonly below: number;
  readonly reach: number;
  // What already covers the map's left edge.
  readonly left: number;
  readonly mode: PopoverMode;
}): ScreenPoint {
  const middle = (left + map.width) / 2;
  if (mode === "beside") {
    const both = reach * 2 + POPOVER_GAP + card.width;
    return {
      x: Math.max(left + reach, middle - both / 2 + reach),
      y: (map.height - below) / 2,
    };
  }
  return {
    x: middle,
    // Low enough for the card to fit above it, unless that would push the
    // building off the bottom.
    y: Math.min(
      POPOVER_TOP + card.natural + POPOVER_GAP,
      map.height - below - POPOVER_MARGIN,
    ),
  };
}
