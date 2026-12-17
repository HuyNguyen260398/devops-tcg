# DevOps City: One Connected City and a Walking Avatar (Phase 6, part 1)

**Date:** 2026-12-17
**Status:** Draft for the owner's review

## Why

The owner asked for the walking avatar, and asked that it come with roads
that connect every building, so the map reads as one city rather than six
separate islands:

> "for the walking avatar, please also consider to add road and make all the
> buildings connected with each other, I want it to be more city vibe, rather
> than being separated to groups or sections as of right now"

Today each district is a tinted slab with a dashed border, set in an empty
grid. Nothing links one building to the next, and nothing could carry a
character from one district to another.

This spec covers the roads, the districts becoming neighbourhoods of one
town, and the avatar that walks those roads. The passport and guided routes
in the original Phase 6 come later, in their own specs. The passport needs
browser storage, which is still an open question in the first spec.

## Goals

1. **Every building is reachable by road from every other.** One connected
   road network covers the whole world, and a test proves it.
2. **One city, not six islands.** Districts stay as named neighbourhoods
   with their own paving and architecture. Their hard dashed borders go, and
   streets run through and between them.
3. **A walking avatar.** A small character walks the roads to whatever the
   reader picks, and the camera follows it.
4. **Nothing that works today breaks.** Clicking, tapping or pressing Enter
   on a building still opens its panel at once. Deep links, the directory,
   Previous/Next, the budgets and 30fps panning all stay as they are.

## Non-goals

The passport and stamps, guided routes, ambient traffic or crowds, and
saving the avatar's position between visits are all out of scope. So is any
change to the 49 concepts or their districts.

## The road network

### Three kinds of road, one grid

Roads are data in `city/src/data/roads.ts`, as rectangles in world tiles, so
they share the buildings' grid and the projection in `lib/iso.ts`.

| Kind       | Width     | Where                                                                     | Look                                              |
| ---------- | --------- | ------------------------------------------------------------------------- | ------------------------------------------------- |
| **Avenue** | 2 tiles   | A ring round the city, and one cross street in each gap between districts | Stone setts with a pale centre line and kerbs     |
| **Street** | 1 tile    | Each district's existing lanes, now paved                                 | The district's own paving colour, from its tokens |
| **Square** | Open area | The new Town Square (see below)                                           | Large flags, with a few benches and trees         |

The lanes are already there. Every building stands on a 2×2 plot inside a
3×3 cell, so a one-tile lane runs round every plot at district offsets 0, 3,
6 and 9. Phase 6 paves those lanes and runs them out through each district's
edge onto the avenues. Relay's caravan road already sits on lane 3, so it
becomes part of the network instead of being a separate feature.

### Gates, bridges and walls

The ground features drawn in Phase 4 decide where a street may cross a
district edge.

- **Walled Medina** keeps its wall on the back edges. Streets leave through
  the open front edges.
- **Castle Town** keeps its moat on the back edges. Streets leave by the
  front edges.
- **Merchant Quay**'s canal gains a small bridge wherever a street crosses
  it. The existing bridge is one of them.
- **Helmsman Harbour**'s water is never crossed. Its streets run along the
  quay edge.
- **Relay Bazaar** and **Round House Village** have no walls. Every lane
  meets the avenue.

### Every building has a door

Each placement gets a **door tile**. This is the street tile in front of the
plot's front-left edge, at (plot col + 1, plot row + 2) in district
coordinates, or front-right when the building's `facing` is `right`. The
avatar walks to the door. A building's art may add a doorstep that joins it
to the street.

### The Town Square

The empty band beyond Round House Village and below Castle Town
(about cols 36–44, rows 18–28) becomes the **Town Square**. Every avenue
meets there. It is where the avatar starts, and it has a notice board
listing the six neighbourhoods. The square holds no concept, so it adds no
building, and it is civic: no monument to a person and no sacred site.

### One city

- The dashed district borders go.
- A district's tint becomes its paving, drawn only under its streets and
  plots, so the avenues between districts read as shared town ground.
- District names stay where they are, as signs at the street that enters
  each one.
- Every block of ground the roads leave over becomes a small park: one
  lawn path for all of them and one to three trees each (`lib/lots.ts`),
  within a budget of 150 elements for the whole city. _(Built 2026-12-17
  in place of avenue lamps: blank lots read as unfinished.)_

### The connectivity contract

`city/src/data/roads.test.ts` joins the layout contract and asserts:

- roads never overlap a building footprint, and stay inside the world;
- every door tile is a road tile;
- a breadth-first search from the Town Square reaches every door tile, so
  all 49 buildings are connected to each other through the square;
- streets never cross Medina's wall, Castle Town's moat or Harbour's water
  except at a gate or bridge listed in the data;
- a new card fails the test until its placement has a reachable door.

## The avatar

### Who walks

A small, friendly character drawn in the same ink-and-paper style, about
one tile tall. The art rules so far have kept people out of the city, so the
spec offers the owner a choice:

- **A courier robot** _(recommended)_: a boxy little robot with a parcel
  on its back, a lamp antenna and two wheels. It reads as "a packet on its
  way", which suits a DevOps city, and it keeps the no-people rule.
- **A traveller**: a simple figure with a satchel, drawn without a face.
- **A hand cart**: a courier's cart with a pennant. No character at all.

The avatar has four facings (one per isometric direction), each a mirror or
redraw of the same parts. It stays under the 120-element budget for a drawn
building.

### How it moves

- **Pick a building** by click, tap, Enter or the directory. The panel
  opens at once, as today. The avatar sets off along the shortest road route
  to that building's door, and the camera eases after it.
- **Tap or click a road** to walk there without opening anything.
- **Walk mode** (a toggle in the map controls, `aria-pressed`). While it is
  on and the map has focus, the arrow keys and WASD step the avatar one road
  tile at a time instead of panning. Standing on a door shows a small
  "Enter ⟨building⟩" sign, and Enter opens that panel. With walk mode off,
  the keyboard pans the camera as it does now.
- **Speed.** About four tiles a second, sped up so that no trip takes
  longer than about 3 seconds. A new destination interrupts the walk in
  progress and replans from the avatar's current tile.
- **Reduced motion.** Under `prefers-reduced-motion` the avatar moves to
  the destination at once and the camera cuts rather than eases.
- **No saved state.** Each page load starts the avatar in the Town Square,
  or at the building's door on a deep link (`/b/dns/`).

### How it is drawn

- The route comes from a pure `lib/roads.ts`. It builds a grid of road
  tiles and runs a breadth-first search, so there is no library and each
  route takes well under a millisecond on the 46×30 world.
- The avatar is one `<g>` moved by an inline transform, set from a
  `requestAnimationFrame` loop through a ref. React does not re-render per
  frame.
- **Painter's order.** The avatar is placed in the building list at its
  current depth key, so it passes behind a building when it walks along the
  lane at that building's back. It moves to a new slot in the DOM only when
  its depth crosses a building's.
- The avatar is `aria-hidden`. A polite live region announces "Walking to
  DNS" and "Arrived at DNS", so the walk is not silent to a screen reader.

## Budgets and performance

- Roads cost about 30 elements: one path per road kind and district, with
  many sub-paths, plus kerb strokes. Props cost at most 150. The avatar
  costs at most 120. The whole map stays under 8,000 elements, and
  `CityMap.test.tsx` checks it.
- `e2e/perf.spec.ts` keeps holding 30fps panning on a 4× throttled phone,
  and gains a second run with the avatar walking.

## Testing

- **Unit.** The road data contract above. Route finding: shortest path,
  unreachable tiles, replanning from mid-route. Door tiles. Depth slotting.
  The walk-mode key map. The reduced-motion jump. The live-region messages.
- **E2E**, on both projects:
  - clicking a building opens its panel at once and the avatar arrives at
    its door;
  - a deep link starts the avatar at that building;
  - walk mode moves the avatar with the arrow keys, and Enter at a door
    opens it;
  - the avatar passes behind a building;
  - no horizontal overflow at 320px;
  - axe stays clean.
- **Review shots** at the far, mid and near zooms, as for each Phase 4
  district, plus the avatar in each facing.

## Delivery

There are two PRs, so the roads can be judged before anything walks on
them:

1. **Roads and Town Square.** Road data and its contract, paving, avenues,
   gates and bridges, the dashed borders removed, the props, and review
   shots.
2. **Avatar.** Route finding, the character art, walking, walk mode,
   camera follow, the live region, and tests.

## Open questions for the owner

1. ~~Who walks?~~ **Decided: the courier robot** (owner, 2026-12-17).
2. Should the Town Square's notice board double as a legend of the six
   neighbourhoods and their topics? _(Recommended: yes. It costs nothing
   extra.)_
