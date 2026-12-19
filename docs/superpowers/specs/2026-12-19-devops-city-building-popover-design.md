# DevOps City: the building card opens above the building

Date: 2026-12-19. Huy asked to change the city so that "the definition card
[...] be opened above the building itself" rather than in the right-hand side
panel, and asked for mockups first. Huy reviewed three, rendered on the real
map (`/mnt/project-files/devops-city/popover-mockups/`), and chose **B: peek,
then expand**.

## Approaches

- **A: full card above.** Today's whole panel moves above the building and
  scrolls inside. Least change, but at about 520px tall it covers half the map
  on a desktop and nearly all of it on a phone.
- **B: peek, then expand (chosen).** The card opens short: district chip,
  title, landmark, definition and keywords. A "Read more" button grows it into
  the full card, with the sketch, components and how it works.
- **C: hanging sign with tabs.** A fixed-size sign on two ropes, with
  Overview, Components and How it works tabs. Fixed height, but tabs hide
  content behind a second set of controls, and the ropes are a new art piece.

## The card

`BuildingPanel` stays the one component that renders a building's content. It
gains an `expanded` prop:

- **Peek** (`expanded` false): the header as today (chip, title, landmark,
  Close), then the definition and the Keywords list, then a full-width
  `Read more` button, then the Previous/Next tour nav as today. The sketch,
  Components and How it works are not rendered.
- **Expanded**: everything today's panel shows, in today's order, with the
  button, now `Show less`, after How it works. The button carries
  `aria-expanded` and `aria-controls` naming the expanded sections' wrapper.

The expanded state lives in `CityShell`. It resets to peek when the card
closes or a building is picked on the map or in the directory, and is kept
when the reader moves with Previous/Next, so touring a district in the full
card does not fold it up at every step.

## Where it sits

A new `BuildingPopover` (in `components/`) replaces both the desktop `aside`
and the phone's `Dialog` sheet. It is absolutely positioned inside `<main>`,
over the map, with a tail pointing down at the building.

- **The anchor** is a world point: the middle of the building's top, just
  above its label pill (`centre.x`, `centre.y - shape.height` less the label's
  height). A pure `popoverPlacement(anchor, camera, viewport, cardSize)` in
  `lib/popover.ts` turns it into screen coordinates with the camera's own
  transform, so the card follows the building as the reader pans or zooms. It
  reads the camera state `useCamera` already keeps; there is no second
  animation loop.
- **Width**: 380px from 1024px up; the viewport less 10px each side below it.
- **Height**: the peek is as tall as its content. Expanded, it grows up to the
  top of the map (less 12px) and scrolls inside, like today's panel.
- **Horizontal clamp**: the card stays 10px inside the map's edges; the tail
  moves along the card's bottom edge so it still points at the building, and
  is hidden when the building is further out than the card's rounded corners.
- **Too little room above** (the reader pans the building up near the top):
  the card flips below the building, with the tail on top. It flips back once
  there is room. When the building leaves the view entirely, the card stays
  clamped inside the map, tail hidden, so reading is never cut off by a pan.

## The camera

Picking a building flies the camera so the building sits low in the view with
the peek fitting just above it. The card measures its own natural height
first, and the camera flies once that is known, with a new pure
`focusAt(camera, point, viewport, at)` that puts a world point on a chosen
screen spot: the label anchor goes to the map's middle across, and down to
`12 + card height + 18` px from the map's top, or higher if the building would
otherwise run off the bottom. Expanding does not move the camera. With no side
panel or sheet any more, the robot-follow margin in walk mode uses the whole
map.

## Phone

The phone gets the same popover instead of the bottom sheet. On a 390×844
screen the peek covers about the top two thirds of the map and leaves the
building and its street in view; expanded, it covers the map down to the
building, as the sheet does today. All its controls stay at least 44px.

## Focus and keyboard

The popover is non-modal on every width, as the desktop panel is today:

- Opening moves focus to the card's heading (today's `focusOnOpen`), so a
  screen reader starts reading it.
- Escape closes it and hands focus back to the building.
- `Read more` keeps focus on the button and the new sections follow it in tab
  order.
- The phone loses its focus trap with the sheet; Tab moves from the card to
  the map controls and back, as it does on a desktop today.

## Motion

The card fades and rises 8px into place (150ms), and the sections that
`Read more` adds fade in (150ms). While the camera flies, the card moves with
the same transition as the map, so it travels with its building. Under `prefers-reduced-motion` both are instant. The flip below/above
is not animated.

## Unchanged

The directory keeps its left panel on a desktop and its sheet on a phone. Deep
links (`/b/<id>/`) open with the peek. Back and Forward, the document title,
the walking robot and its announcements behave as today. Only theme tokens are
used, so no colour is new.

## Contracts

- `lib/popover.test.ts`: placement above the anchor; the clamp at both sides
  with the tail still on the building; the flip below when there is no room;
  the clamp with the tail hidden when the building is out of view.
- `camera.test.ts`: `focus`/`flyTo` with a top inset puts the point at the
  middle of the room below it.
- `BuildingPanel.test.tsx`: the peek renders the definition and keywords but
  not Components or How it works; `Read more` sets `aria-expanded` and shows
  them; `Show less` hides them.
- `CityShell.test.tsx`: no `Dialog` and no side `aside` for a building at
  either width; expanded resets on a new pick and survives Previous/Next;
  Escape closes and refocuses the building.
- e2e (`panel.spec.ts`, desktop and phone): the card's tail sits within a few
  pixels of the building's top centre after a pick; the card stays inside the
  map; Read more reveals Components and How it works; the 44px touch targets
  hold. `pwa.spec.ts`'s sketch check moves behind Read more.
- `CLAUDE.md`'s DevOps City notes replace "the panel is the shared Dialog on a
  phone and a side panel from 1024px" with the popover.

## Out of scope

The TCG deck, the directory's layout, and the art of the buildings. No new
dependencies.
