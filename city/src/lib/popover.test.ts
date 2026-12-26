import { describe, expect, it } from "vitest";
import {
  MIN_ROOM,
  POPOVER_GAP,
  POPOVER_MARGIN,
  POPOVER_TOP,
  SHORT_MAP,
  TAIL_REACH,
  flightTarget,
  placePopover,
  popoverMode,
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

const phone = { width: 390, height: 600 };
const sideways = { width: 844, height: 280 };

describe("popoverMode", () => {
  it.each([
    ["a peek", map, true, false, "hang"],
    ["a peek on a phone", phone, false, false, "hang"],
    ["reading on a wide screen", map, true, true, "beside"],
    ["reading on a phone", phone, false, true, "fill"],
    ["a peek on a phone on its side", sideways, false, false, "beside"],
    ["reading on a phone on its side", sideways, false, true, "beside"],
    [
      "a small phone with little height",
      { width: 320, height: SHORT_MAP - 20 },
      false,
      false,
      "hang",
    ],
  ] as const)("for %s", (_, size, wide, expanded, mode) => {
    expect(popoverMode(size, wide, expanded)).toBe(mode);
  });
});

describe("a card being read", () => {
  const anchor = { x: 720, y: 500 };
  const ground = { x: 720, y: 640 };
  const long = { width: 380, natural: 2000 };
  const whole = map.height - POPOVER_TOP - POPOVER_MARGIN;

  it("fills a phone from top to bottom", () => {
    const place = placePopover({
      anchor: { x: 195, y: 420 },
      ground: { x: 195, y: 560 },
      map: phone,
      card: { width: 370, natural: 2000 },
      mode: "fill",
    });
    expect(place).toEqual({
      left: POPOVER_MARGIN,
      top: POPOVER_TOP,
      maxHeight: phone.height - POPOVER_TOP - POPOVER_MARGIN,
      side: "over",
      tail: null,
    });
  });

  it("stands right of its building, clear of it, at the map's height", () => {
    const place = placePopover({
      anchor,
      ground,
      map,
      card: long,
      reach: 64,
      mode: "beside",
    });
    expect(place.left).toBe(720 + 64 + POPOVER_GAP);
    expect(place.top).toBe(POPOVER_TOP);
    expect(place.maxHeight).toBe(whole);
    expect(place.tail).toBeNull();
  });

  it("goes left when the right has no room, and stays on the map", () => {
    const at = (x: number, size = map) =>
      placePopover({
        anchor: { x, y: 500 },
        ground: { x, y: 640 },
        map: size,
        card: long,
        reach: 64,
        mode: "beside",
      }).left;
    expect(at(1300)).toBe(1300 - 64 - POPOVER_GAP - 380);
    expect(at(-900)).toBe(POPOVER_MARGIN);
    expect(at(300, { width: 600, height: 840 })).toBe(
      600 - POPOVER_MARGIN - 380,
    );
  });

  it("is level with its building when it is short", () => {
    const place = placePopover({
      anchor,
      ground,
      map,
      card: { width: 380, natural: 200 },
      reach: 64,
      mode: "beside",
    });
    expect(place.top).toBe((500 + 640) / 2 - 100);
  });
});

describe("flightTarget", () => {
  const from = { below: 140, reach: 64, left: 0 };

  it("leaves room for a hanging card over the building", () => {
    expect(flightTarget({ ...from, map, card, mode: "hang" })).toEqual({
      x: 720,
      y: POPOVER_TOP + 400 + POPOVER_GAP,
    });
  });

  it("keeps the building on the map under a long card", () => {
    expect(
      flightTarget({
        ...from,
        map: phone,
        card: { width: 370, natural: 900 },
        mode: "fill",
      }).y,
    ).toBe(phone.height - 140 - POPOVER_MARGIN);
  });

  it("centres the building and the card beside it as one", () => {
    const at = flightTarget({ ...from, map: sideways, card, mode: "beside" });
    const place = placePopover({
      anchor: at,
      ground: { x: at.x, y: at.y + 140 },
      map: sideways,
      card,
      reach: 64,
      mode: "beside",
    });
    expect(at.x - 64).toBeCloseTo(sideways.width - (place.left + card.width));
    expect(at.y).toBe((sideways.height - 140) / 2);
  });
});
