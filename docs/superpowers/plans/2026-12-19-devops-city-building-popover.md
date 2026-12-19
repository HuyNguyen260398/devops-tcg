# DevOps City Building Popover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A picked building's card opens above the building as a short peek (definition and keywords) that `Read more` grows into the full card, on every screen width, replacing the desktop side panel and the phone's bottom sheet.

**Architecture:** `BuildingPanel` keeps rendering the content and gains `expanded`. A pure `lib/popover.ts` turns the building's label anchor, the camera and the card's natural height into a screen placement (above, or flipped below, clamped into the map, with a tail offset or none). `BuildingPopover` renders the card at that placement inside `<main>`, measures its natural height and reports it, and `CityShell` flies the camera only once that height is known, so the building lands right under a card that fits.

**Tech Stack:** React, TypeScript, Tailwind + theme tokens, Vitest, Playwright. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-19-devops-city-building-popover-design.md`

## Global Constraints

- Colours are theme tokens only; no literal colours.
- The popover is non-modal at every width: no `Dialog`, no focus trap. Opening focuses the heading; Escape closes and refocuses the building.
- Width 380px from 1024px up; viewport less 10px a side below it. 10px margin to the map's sides and bottom, 12px to its top, 18px gap (the tail) to the anchor.
- The anchor is the top middle of the building's label pill; the flip test uses the bottom of the building's ground diamond.
- Expanding never moves the camera. Previous/Next keeps `expanded`; a pick on the map, in the directory, by Back/Forward or by a door's Enter resets it; so does Close.
- The card moves with the camera's own transition when the camera flies (`--fly`, same easing), and instantly while the reader pans.
- Reduced motion: no entrance animation and no fade on the expanded sections (`--fly` is already 0 there).
- Every control in the card is at least 44px tall below 1024px.

## Review Focus

- A building near the top of the view: the card flips below. Pinned in Task 2.
- A building off screen: the card stays inside the map and the tail hides. Pinned in Task 2.
- A card taller than either side's room (expanded on a phone): it takes the larger side, capped to that room, and scrolls. Pinned in Task 2.
- The camera must not fly twice for one pick (select used to fly, and the deep-link effect flew again). Task 4 makes the measured-height effect the only path.

---

### Task 1: Fly a point to a chosen spot

**Files:** `city/src/lib/camera.ts`, `city/src/lib/camera.test.ts`, `city/src/components/useCamera.ts`, `city/src/components/useCamera.test.tsx`

- [ ] Test `focusAt(camera, point, viewport, at)`: the point lands on `at`, zoom comes in to at least `FOCUS_ZOOM` and keeps a closer zoom. Test `useCamera().flyToAt(point, at)` sets `flying`.
- [ ] Implement `focusAt`; `focus` becomes `focusAt` with the inset room's centre. Add `flyToAt` to `CameraControls`.
- [ ] Commit `feat(city): fly a point to a chosen spot on screen`.

### Task 2: Placement math

**Files:** create `city/src/lib/popover.ts`, `city/src/lib/popover.test.ts`

**Interface:** `placePopover({ anchor, ground, map, card }): Placement` where `anchor`/`ground` are screen points (`ground.y` is the building's lowest screen y), `map` is the viewport, `card` is `{ width, natural }`, and `Placement` is `{ left, top, maxHeight, side: "above" | "below", tail: number | null }` (`tail` is the tail's x from the card's left edge). Export `POPOVER_GAP`, `POPOVER_MARGIN`, `POPOVER_TOP`, `TAIL_REACH` (the corner radius the tail stays clear of, 24px), and `popoverWidth(viewport, wide)`.

- [ ] Tests: above when it fits; centred on the anchor; clamped at each side with `tail` still on the anchor; `tail` null when the anchor is within `TAIL_REACH` of the card's edge or beyond it; below when above has no room but below does; larger side, capped `maxHeight`, when neither fits; `tail` null when the vertical clamp moved the card.
- [ ] Implement. Commit `feat(city): place a building's card above it, or below when there is no room`.

### Task 3: Peek and Read more

**Files:** `city/src/components/BuildingPanel.tsx`, `BuildingPanel.test.tsx`

- [ ] Tests: with `expanded={false}`, the definition and Keywords show and the sketch, Components and How it works do not; the `Read more` button has `aria-expanded="false"` and `aria-controls` naming an element that exists once expanded; clicking it calls `onToggleExpanded`; with `expanded`, all sections show and the button reads `Show less` with `aria-expanded="true"`.
- [ ] Implement: definition and keywords first, then the expanded wrapper (sketch, components, how it works) when `expanded`, then the button. The panel no longer fills its parent's height (`flex h-full` stays on the outer card, see Task 4).
- [ ] Commit `feat(city): open a building's card as a peek that Read more expands`.

### Task 4: The popover replaces the side panel and the sheet

**Files:** create `city/src/components/BuildingPopover.tsx`, `BuildingPopover.test.tsx`; modify `CityShell.tsx`, `CityShell.test.tsx`, `BuildingShell.tsx` (export `labelAnchor`), `app/globals.css`

- [ ] `labelAnchor(building)` in `BuildingShell.tsx` returns the label pill's top middle in world coordinates, and `BuildingLabel` uses it.
- [ ] `BuildingPopover` props: `anchor`, `ground` (screen), `map` (viewport), `wide`, `flying`, `onMeasure(height)`, `children`. A layout effect measures the natural height (header + scroller's `scrollHeight` + nav) on every render whose content changed, and on resize; it calls `onMeasure` when it changes. It renders an absolutely positioned wrapper with `transform: translate(left, top)`, `data-flying` for the transition, `data-side`, `width`, `maxHeight`, and the tail when `tail` is not null. Test: renders the tail and placement from given numbers; calls `onMeasure`.
- [ ] `CityShell`: drop `PANEL_WIDTH`, `SHEET_SHARE`, `insetFor`, the aside and the building `Dialog`; keep the directory's. `select(id, { keep })` no longer flies; state `expanded` and `cardHeight: { id, height }`. A layout effect flies with `flyToAt(labelAnchor, at)` once per pick when `measured` and `cardHeight.id === selectedId`, where `at.x` is the map's middle and `at.y` is `min(POPOVER_TOP + height + POPOVER_GAP, map.height - below - POPOVER_MARGIN)` with `below` the label-to-ground distance at the flight's zoom. Escape and refocus apply at every width; the robot follows with `NO_INSET`.
- [ ] CSS: `.building-popover` (paper, outline, sticker shadow, radius), its tail for both sides, the entrance (fade and 8px rise, 150ms) and the expanded sections' fade, both off under reduced motion; remove `.panel-sheet`.
- [ ] Update `CityShell.test.tsx`: the card is not in an `aside` or a `dialog` at either width; expanded resets on a new pick and survives Previous/Next; Escape closes and refocuses on a phone too; the directory tests are unchanged.
- [ ] Run the city's unit suite, typecheck, lint, format. Commit `feat(city): open a building's card above the building`.

### Task 5: e2e and docs

**Files:** `city/e2e/panel.spec.ts`, `city/e2e/pwa.spec.ts`, `CLAUDE.md`, the spec

- [ ] `panel.spec.ts`: after a pick, the tail's tip sits within 4px of the label's top middle and the card is inside the map, on both projects; Read more reveals Components and How it works; the sketch test clicks Read more first; the 44px check reads the popover's buttons instead of the dialog's. `pwa.spec.ts`: Read more before the sketch check.
- [ ] `CLAUDE.md`: replace the panel sentence in "Deep links are static pages" with the popover, and add a bullet on how it is placed and flown to.
- [ ] Build the city, run the full e2e suite on both projects, unit suite with coverage, typecheck, lint, format. Commit `test(city): pin the card above its building` and `docs: note the city's building popover`.
