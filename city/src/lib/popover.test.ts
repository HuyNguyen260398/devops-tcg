import { describe, expect, it } from "vitest";
import {
  MIN_ROOM,
  POPOVER_GAP,
  POPOVER_MARGIN,
  POPOVER_TOP,
  TAIL_REACH,
  placePopover,
  popoverWidth,
} from "./popover";

const map = { width: 1440, height: 840 };
const card = { width: 380, natural: 400 };

describe("popoverWidth", () => {
  it("is 380px on a wide screen", () => {
    expect(popoverWidth(map, true)).toBe(380);
  });

  it("fills a phone less a margin each side", () => {
    expect(popoverWidth({ width: 390, height: 780 }, false)).toBe(
      390 - POPOVER_MARGIN * 2,
    );
  });
});

describe("placePopover", () => {
  it("sits above the anchor, centred on it, with the tail on it", () => {
    const place = placePopover({
      anchor: { x: 720, y: 600 },
      ground: { x: 720, y: 700 },
      map,
      card,
    });

    expect(place.side).toBe("above");
    expect(place.top + 400).toBeCloseTo(600 - POPOVER_GAP);
    expect(place.left).toBeCloseTo(720 - 190);
    expect(place.tail).toBeCloseTo(190);
  });

  it("stays inside the map's left edge with the tail still on the anchor", () => {
    const place = placePopover({
      anchor: { x: 60, y: 600 },
      ground: { x: 60, y: 700 },
      map,
      card,
    });

    expect(place.left).toBe(POPOVER_MARGIN);
    expect(place.tail).toBeCloseTo(60 - POPOVER_MARGIN);
  });

  it("stays inside the map's right edge with the tail still on the anchor", () => {
    const place = placePopover({
      anchor: { x: 1400, y: 600 },
      ground: { x: 1400, y: 700 },
      map,
      card,
    });

    expect(place.left + card.width).toBe(map.width - POPOVER_MARGIN);
    expect(place.left + (place.tail ?? 0)).toBeCloseTo(1400);
  });

  it("hides the tail when the anchor is past the card's rounded corner", () => {
    expect(
      placePopover({
        anchor: { x: POPOVER_MARGIN + TAIL_REACH - 4, y: 600 },
        ground: { x: 20, y: 700 },
        map,
        card,
      }).tail,
    ).toBeNull();
    expect(
      placePopover({
        anchor: { x: -200, y: 600 },
        ground: { x: -200, y: 700 },
        map,
        card,
      }).tail,
    ).toBeNull();
  });

  it("flips below the building when there is no room above", () => {
    const place = placePopover({
      anchor: { x: 720, y: 150 },
      ground: { x: 720, y: 250 },
      map,
      card,
    });

    expect(place.side).toBe("below");
    expect(place.top).toBeCloseTo(250 + POPOVER_GAP);
    expect(place.tail).toBeCloseTo(190);
  });

  it("takes the larger side, capped, when neither fits", () => {
    const place = placePopover({
      anchor: { x: 720, y: 500 },
      ground: { x: 720, y: 600 },
      map,
      card: { width: 380, natural: 900 },
    });

    expect(place.side).toBe("above");
    expect(place.maxHeight).toBeCloseTo(500 - POPOVER_GAP - POPOVER_TOP);
    expect(place.top).toBeCloseTo(POPOVER_TOP);
    expect(place.tail).toBeCloseTo(190);
  });

  it("never caps below the minimum room, and hides the tail when clamped", () => {
    const place = placePopover({
      anchor: { x: 720, y: -400 },
      ground: { x: 720, y: -300 },
      map,
      card,
    });

    expect(place.maxHeight).toBeGreaterThanOrEqual(MIN_ROOM);
    expect(place.top).toBeGreaterThanOrEqual(POPOVER_TOP);
    expect(place.tail).toBeNull();
  });
});
