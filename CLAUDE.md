# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

DevOps TCG is a read-only concept study deck (ninety-nine hardcoded cards) built
as a Next.js 14 static export and served from a private S3 bucket behind
CloudFront at https://tcg.nghuy.link. There is no backend, API, database, auth,
cookie, or browser persistence — and adding one is out of scope by design (see
`docs/architecture.md` → "Intentionally Absent").

The repo is a pnpm workspace with a second app beside it: **DevOps City**
(`city/`), an explorable isometric map of the same concepts at
https://city.nghuy.link. Both apps read the card data from
`packages/concepts` (`@devops/concepts`); see "DevOps City" below.

## Commands

All frontend commands run from `frontend/` (or with `pnpm --dir frontend …`
from the repo root). Node 20 (`.nvmrc`) + pnpm 9 via `corepack enable`.

```bash
pnpm --dir frontend dev                     # http://localhost:3000
pnpm --dir frontend format:check            # prettier
pnpm --dir frontend lint                    # next lint
pnpm --dir frontend typecheck               # tsc --noEmit
pnpm --dir frontend test                    # vitest (jsdom)
pnpm --dir frontend test:coverage           # enforces 85/85/80/85 thresholds
pnpm --dir frontend build                   # static export -> frontend/out
pnpm --dir frontend exec playwright install chromium
pnpm --dir frontend test:e2e                # serves frontend/out on :4173
```

Single test runs:

```bash
pnpm --dir frontend exec vitest run src/lib/shuffle.test.ts
pnpm --dir frontend exec vitest run -t "flips with card click"
pnpm --dir frontend exec playwright test --project=mobile -g "flip"
```

`pnpm build` must run before `test:e2e` — Playwright serves `frontend/out/`,
not a dev server. The Playwright suite runs two projects: `chromium` (desktop)
and `mobile` (320×700).

Terraform (all offline checks; `-backend=false` init is required first for
roots that declare a remote backend):

```bash
terraform fmt -check -recursive infra
terraform -chdir=infra/bootstrap test
terraform -chdir=infra/modules/frontend test
terraform -chdir=infra/modules/domain test
terraform -chdir=infra/envs/prod validate
tflint --chdir=infra --recursive
uvx checkov -d infra --quiet
actionlint .github/workflows/quality.yml .github/workflows/deploy.yml
```

Terraform module tests use native `.tftest.hcl` files with mock providers, so
they need no AWS credentials. CI pins Terraform 1.15.5.

## Frontend architecture

Data flows one way: `packages/concepts/src/conceptCards.ts` (a typed literal
array satisfying `ConceptCardData` from `packages/concepts/src/types.ts`, both
imported as `@devops/concepts`) → `app/page.tsx` →
`ConceptExplorer`, which filters it and hands the result to either `CardGrid`
(viewports ≥1024px in grid view) or `ConceptDeck` → `ConceptCard` →
`CardFront`/`CardBack`, with `DeckControls` rendering the side arrows. Deck
bounds, counter, and navigation all derive from the length of the array the
deck is given, so adding a card is a data change plus tests — never a component
redesign.

Non-obvious mechanisms worth knowing before editing `ConceptDeck.tsx`:

- **Hydration-safe shuffle.** The server render must be deterministic, so the
  Fisher-Yates shuffle (`src/lib/shuffle.ts`, randomness injectable via the
  `random` prop) runs in an effect after mount. Until `deckOrder` matches the
  current `cards`/`random` identity, the component renders `DeckPlaceholder` —
  a layout-stable skeleton. Tests inject a deterministic `random` (e.g.
  `() => 0.999999`, which leaves the source order intact) rather than stubbing
  `Math.random`.
- **Slot-based travel, not a re-rendered track.** Every card within
  the deck's spread of the active index stays mounted, keyed by `card.id`, and
  carries `data-slot` — its shortest signed distance from centre — plus the
  `--depth` (`|offset|`) and `--side` (`-1`/`0`/`1`) that place it. `globals.css`
  turns those two numbers into one formula for every rank — how far out it
  sits, how much it shrinks, which way it tilts, how far it has faded — and
  transitions between them, so changing the index makes the *same DOM node*
  travel from one slot to the next. How many ranks are mounted comes from the
  viewport: `RANK_BREAKPOINTS` in `ConceptDeck.tsx` (derived from the
  `--slot-*` geometry tokens, and re-measured on resize) says how many fit, so
  a phone still shows three cards while a wide screen fills with nine. One rank
  beyond those is mounted carrying `data-staged` and painted at zero opacity,
  so an arriving card is never mounted into view. Consequences worth
  remembering: nothing may key off a remount; only `offset === 0` renders a back face, takes focus, or gets
  `data-face`, so `.concept-card[data-face]` is the active-card selector; and
  because several cards are mounted at once, per-card element ids must come from
  `useId()` and test queries for card content must be scoped to one slot.
  `globals.css` also owns the 3D flip (`.concept-card-inner`, driven by
  `data-face`, with `data-flip` choosing between a `+180deg` and a `-180deg`
  rotation so the turn is a coin toss rather than the same animation every
  time — both settle to the same matrix and both are edge-on at half the flip,
  so the visibility swap is unaffected) and the `prefers-reduced-motion: reduce` block that zeroes both
  the flip and the slot transitions (through the `--travel`/`--flip` tokens).
- **Everything that decorates a face is a background layer on it.** The face
  is itself the scroll container, so an absolutely positioned overlay inside it
  travels with the content — that is what used to drag the glass sheen's
  rounded bottom edge into the middle of any card long enough to scroll. The
  sheen is therefore the first `background-image` layer, above the surface
  gradient and the conic foil rim; backgrounds stay fixed to the padding box.
  Do not reintroduce a decorative `::after`, and do not move the scrolling into
  a child: Chromium refuses to deliver a touch scroll to a scroller that sits
  inside a 3D rendering context behind a rounded clip — an `overflow: hidden`
  ancestor with a radius, one pixel of `border-radius` on the scroller itself,
  or even a rounded clip on a descendant such as the artwork block. The face
  being the scroller is what keeps a finger able to scroll a long card, and it
  fails only on Linux Chromium, so `pnpm test:e2e` on macOS will not catch it.
  The same fact is why each face's content block is `min-h-full` rather than a
  height-capped `h-full` flex column: a capped block lets long content spill
  past its own `padding-bottom`, parking the last line on the card's bottom
  edge instead of leaving room under it.
- **The shuffle is a reel, built from the slot travel itself.**
  `ShuffleControl` sits in the deck's flow under the carousel on a wide screen
  (the fixed arrow layer is for the arrows only); below 1024px it and the
  arrows are replaced by `DeckToolbar`. A click deals a new order, rotates it so the
  card already in hand keeps its index — otherwise the deck would cut to
  another card before the reel had moved a pixel — and then slides that order
  past, right to left, by advancing the active index one step at a time. Each
  step writes its own `--travel` and `--travel-ease` onto the track before the
  index changes, so the reel *is* the ordinary slot transition, repeated: eight
  to eleven steps run flat out and linear at `SPIN_FAST`, then the last
  `SPIN_BRAKE_STEPS` stretch towards `SPIN_SLOWEST` and the final one eases out
  onto the card it stops on. There is no second animation system and no timing
  token to keep in sync — `globals.css` only lifts the neighbouring slots'
  opacity under `data-spinning` so the reel reads as a stream of cards, and the
  track's inline properties are removed when it stops. A flip, a navigation, a
  swipe or a second shuffle is refused while the reel runs, and under
  `prefers-reduced-motion` the deck lands on the same card at once — so the
  animation's payload is never gated on an animation nobody sees.
- **Colour comes from theme tokens, never from the palette.** `globals.css`
  declares every theme-dependent value as a custom property twice — on `:root`
  for the `neon` default and on `[data-theme="sketch"]` for the light sketch
  theme — and `tailwind.config.ts` maps them to semantic names (`text-ink`,
  `bg-panel`, `border-rule`, `font-display`). A component must never reach for
  `text-cyan-200` or a hex literal, and because the tokens are opaque strings,
  Tailwind opacity modifiers (`text-ink/60`) do not work on them. `ThemeToggle`
  is the only component that knows a theme exists: it stamps `data-theme` on
  the document element and writes the `devops-tcg-theme` key, and an inline
  script in `layout.tsx` replays that key before first paint so a stored sketch
  choice never flashes neon. Adding a theme is a third token block, not a
  component change.
- **Two layouts, one filtered array.** `ConceptExplorer` is the shell: it owns
  the search filter, the stored view preference (`devops-tcg-view`, a second
  key alongside the theme's) and a mount-time `matchMedia("(min-width:
  1024px)")` measurement, and renders nothing that depends on the viewport
  until that measurement lands — the same placeholder beat the deck already
  takes for its shuffle, which is why the view preference needs no pre-paint
  script the way the theme does. Matching lives in `packages/concepts/src/filterCards.ts`:
  every whitespace-separated token must appear in the card's title, type,
  keywords or definition, ANDed with the category chip, and the chips are
  derived from the data so a card in a new category needs no code change beyond
  the data — with one caveat the chip strip itself imposes: it hides its
  scrollbar (a visible one under four chips reads as a broken layout), so
  anything past its edge on a wide screen is invisible rather than merely out of
  reach, and `AppHeader`'s `lg:max-w-[38.5rem]` search column is sized for the row the
  chips make rather than for the field above them. A ninth category has to be
  measured against that width, at 1024px too; `card-explorer.spec.ts` asserts the strip does
  not overflow. The
  filtered array must stay memoised — `ConceptDeck` re-deals its order whenever
  its `cards` prop changes identity, so a fresh array per render would reshuffle
  the deck on every keystroke, and `filterCards` returns the very array it was
  given when nothing is filtered for the same reason. Above 1024px the reader
  chooses between the grid and the carousel, so `RANK_BREAKPOINTS` stays whole;
  below it the carousel is the only layout and the toggle is absent rather than
  disabled. Every modal — the grid's card dialog and the phone's search sheet —
  renders through one `Dialog`, and the deck's document-level Enter/Space/Arrow
  shortcuts stand aside for any text field or anything inside a `[role="dialog"]`
  so a space typed into the search box is a space and not a flip. `AppHeader`
  carries the title, the search slot, the view toggle and `ThemeToggle`, so the
  first tab stop is now the search control rather than the theme toggle.
- **One control bar below 1024px.** `DeckToolbar` is the narrow layout's whole
  chrome: five equal grid columns holding previous, `ThemeToggle`, shuffle, the
  search button and next, each centred in its own cell so the middle one sits
  on the deck's centre line at any width. It is an in-flow child of the deck's
  column, not a fixed overlay, so it reserves its height and can never cover a
  card face — and `DeckPlaceholder` renders it inert at the same height, or
  hydration would shift the card. A control is switched off by being given no
  handler, so no caller passes a no-op beside a flag. The deck owns navigation
  and shuffle, so it renders the bar and takes the search button as a
  `searchControl` slot from `ConceptExplorer`, which owns the filter; the
  explorer renders the same bar itself in the empty-results state, where there
  is no deck and the reader most needs the search button back. `AppHeader`
  drops its own `ThemeToggle` there (`showThemeToggle`) rather than showing two.
- **The faces are swapped by `visibility`, not by backface culling.** WebKit
  does not backface-cull a composited scrolling layer, and both faces scroll,
  so on iOS the turned-away face painted its mirrored text straight through the
  face in view. `backface-visibility: hidden` stays for the browsers that
  honour it, but correctness comes from `.card-face-*` being `visibility:
  hidden` by default and switched on by `data-face` with a `--flip-half` delay,
  so the swap lands exactly where both faces are edge-on. `--flip-half` must
  stay half of `--flip`, and a card leaving the centre resets its flip with no
  transition because its back face unmounts in the same render.
- **The page has an entrance, and only a page load plays it.**
  `ConceptExplorer` holds a one-way phase, `holding → arriving → done`, stamped
  on `.app-stage` as `data-intro`. While holding, it renders `DeckLoader` (three
  card backs riffling on CSS keyframes alone, so the server's HTML is already
  animating before hydration) in place of the old "Preparing the deck" beat,
  with an inert `DeckToolbar` under it on a phone so the card does not jump.
  The hold is `INTRO_HOLD` (1000ms) counted from `performance.now()`, i.e. from
  the start of the page load, and it also waits for the viewport measurement.
  Arriving, the grid gets `data-arriving` for `GRID_ARRIVE` (a CSS fade) and
  the deck gets `dealOnArrival`, which calls its own `shuffle()` once and
  reports back through `onArrived` when the reel stops — the entrance *is* the
  Shuffle button's reel, not a second animation. Under reduced motion there is
  no hold, no reel and no fade. Nothing but mounting restarts it, so a filter,
  a view switch or a resize never replays it. Unit tests opt out with
  `intro={false}` or shorten it with `introHold`; e2e specs open the page with
  `arrive(page)` from `e2e/arrive.ts`, which waits for `data-intro="done"`,
  and only `loading-intro.spec.ts` uses a bare `goto`. Because the deck now
  opens mid-order, an off-centre card's face carries `tabIndex={-1}`: Chromium
  makes a scroller with nothing focusable inside it a tab stop, `aria-hidden`
  or not, and those faces would otherwise take Tab before the card in hand.

Behavioral contracts the tests enforce (don't regress them silently):
card click / Enter / Space all flip; arrow buttons are named `Previous card`
and `Next card` with `aria-hidden` SVG chevrons; the `Shuffle` button is
centred under the card, deals a new order, reels forwards eight to eleven cards
and stops front-up on the card it dealt; below 1024px every control sits in one
evenly spaced bar clear of the card, each target at least 44px; every pair of adjacent cards in the
spread stands the same gap apart at any width; keyboard focus is restored to the active card after
ArrowLeft/ArrowRight navigation but not after button clicks; the deck prints
no counter, so which card is centred is read from the card's own name (or the
track's `data-position`); no horizontal document
overflow at 320px; images failing to load keep the definition readable;
typing in the search bar filters both layouts on every keystroke and the count
is a polite live region; a grid tile opens a dialog whose Escape returns focus
to that tile, Escape being its only announced way out; the dialog's
Previous/Next wrap through the filtered results only;
a dismissed search sheet keeps its filter and marks the header trigger, and
hands keyboard focus back to the live search button; the grid
scrolls inside the locked shell rather than scrolling the document; a page
load shows the `Loading the deck` wheel for at least 1s, then reels the deck
once or fades the grid in, and nothing else ever replays it.

## DevOps City

Commands mirror the TCG's, against `city/` (`pnpm --dir city dev` serves
http://localhost:3001; `test:e2e` serves `city/out` on :4174 with the
CloudFront CSP from `city/serve.json`, so both apps' suites can run side by
side). The shared data has its own suite: `pnpm --dir packages/concepts test`.
Run `pnpm install` from the repo root — there is one lockfile, `pnpm-lock.yaml`.

- **One-way data, keyed by id.** `conceptCards` stays the only source of
  topic copy. `city/src/data/placements.ts` adds, per card id, a district
  (its topic: panel chip, Previous/Next tour, directory group), a
  `BuildingKind` and a landmark name, in each district's tour order.
  Placement never adds fields to `ConceptCardData`, so a new card is "one
  card object + one placement line" and the TCG's content-contract test is
  untouched.
- **One mixed city grid.** Position does not follow district.
  `data/cityGrid.ts` lays 13×9 cells, each a 2×2 plot, inside a two-tile
  ring avenue: a 44×32 world. `COL_LANES`/`ROW_LANES` give the road before
  each cell: zero where two plots stand back to back in a downtown block,
  two lanes between blocks and round the square, one inside the square's
  rows and columns. Rows 0 and 8 and columns 0 and 12 are streets of their own along the city's
  four edges. The 3×3 Town Square is exactly in the middle. `PARK_CELLS` are parks, which
  leaves exactly one cell per building. Building on a park
  deals the whole city again, so the layout test may ask for a different one. `mixDistricts` fills the cells row
  by row with the district that has the most buildings left and differs
  from the cell's left, upper-left, upper and upper-right neighbours, so no
  two adjacent buildings share a style. It is deterministic, so a deep
  link's position is stable. Adding a card means adding a cell, or turning
  a park into one.
  The districts in `STREETS` are the exception: `aqueduct` lines row 0 and
  `haveli` and `world` row 8, `railway` column 12 and `joseon` column 0, each in tour order,
  `watch` the spare plots at the top and left corners, `cornerstone` the right
  corner, `crossroads` the front corner and three plots elsewhere, and the
  mix runs over `MIXED_CELLS` without them, so a building added to a street moves nothing else.
- **The layout contract.** `city/src/data/layout.test.ts` is the city's
  content contract:
  - every concept is placed exactly once, and nothing unknown is placed;
  - every building stands on a plot of the grid, and no two overlap;
  - there is exactly one cell per building;
  - no two neighbouring plots share a district, except along a street;
  - every `BuildingKind` is drawn by a known shape;
  - the per-district counts from the spec hold.

  A new card fails it until it has a cell.
- **The SVG budget.** The map is plain React SVG, no canvas and no library:
  `lib/iso.ts` projects a 2:1 diamond grid (64×32 tiles), `lib/world.ts`
  sorts buildings into painter's order, and every building is a focusable
  button with an accessible name. `CityMap.test.tsx` caps the whole map at
  8,000 elements and each building at 40 (Phase 4's art raises the per-building
  cap to about 120 in its own spec); `e2e/perf.spec.ts` holds 30fps panning on
  a 4× throttled phone. Ground is a pattern, not a tile per cell, for the same
  reason. A pan paints every drawn element again, so `useOffScreen` marks the
  buildings past the screen's edge (`data-off-screen`) and CSS drops their
  drawing, never their button, except while the camera glides. A camera that
  flies during a pan therefore costs twice, so a drag ends the following of
  the robot (`onGrab` in `useCamera`).
  Nothing always on the map may use `scale`, a skew or `animateMotion`: one
  drawn anywhere makes Chromium paint the whole city again on every step of a
  pan. `Wildlife.tsx` multiplies its coordinates out instead, and
  `Outskirts.test.tsx` holds the desert to plain `translate`s.
- **The camera is a transform, not a viewBox.** `lib/camera.ts` is pure
  (clamp, zoom about a point, fit, focus) and `useCamera` applies it as one
  inline CSS transform on `.city-world`. Zoom runs 0.35–2.5, and
  further out where a small screen needs it to show the whole city
  (`minZoomFor`); a phone still opens at 0.35 (`opening`). Building labels
  appear from `LABEL_ZOOM` (1.6), a focused building comes in to at least
  `FOCUS_ZOOM`, and a pointer that moves more than `CLICK_SLOP` (6px) is a pan,
  not a click — the pan starts from the pointer-down point so it does not lag
  by the slop. A flicked touch leaves the map gliding (`lib/glide.ts`); any
  other move of the camera ends the glide first (`fly` in `useCamera`), and a
  touch that catches it is not a tap. The selected label draws in a top layer so buildings never
  cover it; districts have no name panels on the map.
- **Deep links are static pages.** `app/b/[id]/page.tsx` exports one page per
  card (`trailingSlash: true`, so `/b/dns/`), which opens with that building's
  card. In the app, selecting a building `pushState`s `pathFor(id)` and
  `popstate` restores it; `idFromPath` is the inverse. CloudFront's S3
  origin has no index documents, so `city-prod` sets the frontend module's
  `directory_index`, a viewer-request CloudFront Function that maps `/b/dns/`
  to `/b/dns/index.html`. Local e2e cannot catch its absence — `serve` resolves
  folders itself — which is why `deploy-city.yml` smoke-checks `/b/dns/`.
- **A building's card hangs above the building.** At every width the open
  building's `BuildingPanel` renders inside `BuildingPopover`, over the map,
  with a tail pointing down at the label pill (`labelAnchor` in
  `BuildingShell.tsx`). It opens as a peek (definition and keywords);
  `Read more` adds the sketch, components and how it works, and stays on
  through Previous/Next but not for a new pick. It sits in the footer, outside
  the scrolling body, so it is in reach on any screen. A card being read, and
  any card on a phone on its side, takes the map's height instead of hanging:
  `popoverMode` says `fill` below 1024px and `beside` the building otherwise. `lib/popover.ts` is pure: it
  places the card above, or below when there is no room above, caps its
  height to that room and keeps it inside the map, dropping the tail when it
  cannot reach the building. The card is placed from the camera state, so it
  follows pans and zooms, and while the camera flies it glides on the map's
  own `--fly` curve. The camera does not fly on the click: the card measures
  its natural height first, and `CityShell` then `flyToAt`s the label to the
  map's middle, just low enough for that height to fit above it. The card is
  non-modal (no `Dialog`): opening focuses its heading, Escape closes it and
  refocuses the building. The directory keeps its side panel and sheet; `lib/directory.ts` puts the
  best match first, which Enter opens.
- **Artwork is copied in, never committed twice.** The card art lives in
  `packages/concepts/images/`; each app's `dev` and `build` start with
  `pnpm images` (`packages/concepts/scripts/copy-images.mjs`), which replaces
  its git-ignored `public/images/` — everything for the TCG, only the
  `*-sketch.svg` drawings for the city, whose card shows the sketch under Read more.
- **Installable and offline, like the TCG.** `city/scripts/build-sw.mjs`
  writes `out/sw.js` (caches prefixed `devops-city-`) after `next build`.
  Each page is precached under its folder (`/b/dns/`), with path segments
  percent-encoded the way Next requests them — the building route's chunk
  sits under a literal `[id]` folder — and offline a deep link answers with
  its own cached page. `deploy-city.yml` publishes `sw.js` last, after the
  invalidation, as `deploy.yml` does; `city/deploy.test.ts` holds that order.
- **One road network, proven connected.** `data/roads.ts` holds the ring
  avenue, the Town Square (the cells between the roads that loop round
  it), `SPAWN` at its middle and the lane `COL_BANDS`/`ROW_BANDS`.
  `lib/roads.ts` paves every band as a street and gives every building a
  door tile (front edges first, then the back, since a block's inner
  plots face each other). `data/roads.test.ts` is the contract: every door
  is reachable from `SPAWN`, no plot is paved, every building has a road
  along an edge, and every band runs from ring to ring. `lib/streets.ts`
  cuts the roads into segments between crossings for the street dressing:
  a dashed centre line each, a zebra where one meets a two-lane road or
  the square, and a lamp on each main-road segment's inner kerb. Roads draw as asphalt with a sidewalk stroked along
  every kerb (outline then fill, twice the same path). There is no district ground any more: no tints,
  walls, moat, canal or bay. The pod's caïque floats in a basin drawn on
  its own plot. Roads draw as a few long paths (`lib/roadShapes.ts` merges
  row runs and kerb runs) because panning cost grows with path complexity.
  The park cells are lots (`lib/lots.ts`). Their trees, the lamps, and the
  square's benches, notice board and corner trees are props
  (`lib/props.ts`).
  Park trees are a fixed mix of pine, oak and lollipop (`lib/props.ts`
  gives each its species by its place in its park, so every park mixes),
  planted two to six to a park and never on a tile a lamp stands in front
  of on screen (`hiddenBehind` in `lib/lots.ts`); the square's four trees
  stand in planters. `art/town/Trees.tsx` draws them.
  `slotFor` places each prop in the painter's order beside the buildings.
- **Traffic drives the two-lane loops.** `lib/traffic.ts` is pure: two
  `LOOPS` of two lanes (the ring avenue and the roads round the square),
  inner lane clockwise and outer anticlockwise so cars keep right, evenly
  spaced `CARS` at one `CAR_SPEED`, so none ever meets another, and `carAt`
  for a car's place and facing at a time. `lib/fleet.ts` lists the `LOOKS`
  (cars in four colours, taxi, van, bus, fire engine, pickup, camper,
  container truck) and each kind's `BODY`; `clearance` is the space between
  two bodies. A vehicle turns a corner at once about its centre, so the outer
  lanes take nothing over a tile long. A new look is a `LOOKS` entry, its art
  in `Vehicle.tsx` and a place in a lane's `fleet`; the 3D model picks it up.
  `traffic.test.ts` holds that they stay on carriageway, never touch and
  clear the lamps. `useTraffic` (in
  `CityMap`, on unless reduced motion) runs one `requestAnimationFrame`
  loop for every car, writing each `<g>`'s transform through a ref and
  setting state only when a car turns or reaches a new tile, which re-slots
  it in the painter's order with the robot. The same loop drives the
  highway's cars (`lib/highway.ts`): four each way, fast in the desert and
  at `CAR_SPEED` near town, through town on the Town Square's north-east
  street. Town cars never wait, so a highway car holds before each stretch
  (`ZONES`, found by sampling the loops) where a town car could come near,
  and goes only when it can drive the whole stretch clear. That needs
  state, so it is a fixed-step simulation (`stepHighway`, `STEP` 1/30s)
  rather than a closed form; `highway.test.ts` drives twenty minutes and
  holds that no two cars meet and no car stops inside a stretch.
  `art/town/Vehicle.tsx` draws each in its own 2×2 frame, written once from
  tail to nose, with wheels on its visible side and head or tail lights on
  its visible end. The CityShell tests' frame mock drops frames requested
  more than a few deep, because the traffic never stops asking.
- **The courier robot walks those roads.** `lib/walk.ts` is pure (path,
  clock, `SPEED` of 4 tiles a second sped up so no trip passes `MAX_TRIP`
  of 3 seconds, the facing per leg, `joinRoute` for replanning mid-walk).
  `useWalker` writes the robot's transform through a ref on each
  `requestAnimationFrame`, starting a walk's clock on its first frame, and
  sets React state only when the nearest tile or the facing changes; under
  reduced motion it arrives at once. `walkerSlot` (in `lib/world.ts`)
  places the robot in the buildings' keyed list: summed corners are not
  enough beside a long building, so it goes after every building it stands
  in front of along either axis and shares screen columns with, and
  `world.test.ts` checks that against every road tile. `BuildingShell` is
  memoised, so a new slot moves one node. Picking a building still opens
  its panel at once and walks the robot to its door (`DOORS`, exposed as
  `data-door`); a click on a road walks there with the camera following
  (`onGround`); walk mode (`aria-pressed` map control) hands arrows/WASD to
  the robot and shows an "Enter …" sign at a door. The robot is
  `aria-hidden`; a polite live region in `CityShell` says "Walking to…" and
  "Arrived at…". Shell unit tests mock `requestAnimationFrame` to jump ten
  seconds a frame, so a walk ends on its second frame.
- **The town stands in a desert.** `lib/outskirts.ts` is pure: one
  `HIGHWAY` carries the street along the Town Square's north-east side
  (row lane 3) out of both sides of the ring avenue, 400 tiles each way,
  so the town has one road in from the north-west and one out to the
  south-east, and `EXITS` opens the ring's kerb there (`kerbPath`'s
  `alsoPaved`). `LANDFORMS` (mountain ranges behind the city, mesas and
  buttes nearer in), `SCRUB` and `POLES` come from fixed seeds, so the
  desert is the same on every load; `outskirts.test.ts` holds that none
  of it touches the city or the highway and that nothing in front of the
  city stands taller than 1.8 tiles, so no building is ever hidden.
  `art/town/Outskirts.tsx` draws it in two memoised passes, `DesertBehind`
  under the city's ground and `DesertInFront` after the buildings; memo
  matters, since the map re-renders as the robot and cars move, and
  without it `perf.spec.ts` drops under 30fps. The map's background is
  `--sand`, so there is no blank paper at any zoom. It is scenery only:
  not walkable, `pointer-events: none`. Four wildlife habitats
  (`lib/wildlife.ts`: watering hole, prairie dog town, saguaro stand,
  coyote den) are drawn by `art/town/Wildlife.tsx` among the landforms in
  depth order; `clashes` keeps each clear of the city, the highway and the
  rocks, and scrub keeps off them. The two hawks over the saguaros are the
  only moving animals (SMIL `animateTransform`), and only when traffic moves.
- **World Street mixes cultures.** Every other district is one culture's
  style. `world` ("Compute models", `art/world/`) is public buildings people
  know by sight, each from its own culture, so its tokens are named for
  materials and `parts.tsx` holds no shared wall or roof.
- **Station Street is a railway.** `railway` ("Deployment and release",
  `art/railway/`) lines the bottom-right edge. `parts.tsx` holds its track,
  wagons, tank engine and semaphores: each is laid along a `Run` (an axis and
  where across it the line lies), so a building places rolling stock by its
  distance along the line. The trains stand still.
- **Beacon Street is an old Korean town.** `joseon` ("Infrastructure and
  operations", `art/joseon/`) lines the top-left edge. `parts.tsx` holds its
  plaster halls, its tile roofs with lifted corners, its pots and its coursed
  stone. Lattices, joints and small things go in a `.joseon-fine` group, whose
  outlines are thinner; at full width they are lost.
- **Watch Corners guards two corners.** `watch` ("Security practices",
  `art/watch/`) takes the plots the streets left at the city's top and left
  corners (`CORNERS` in `cityGrid.ts`). Like World Street, every building is
  from its own culture; it borrows that street's shadows, ledges and strokes.
  `Fine` is its `.detail` group with thinner outlines.
- **Cornerstone holds the right corner.** `cornerstone` ("Architecture",
  `art/cornerstone/`) is one New England church so far, on row 0, column 12,
  where its steeple stands behind no other building.
- **Crossroads fills the last plots.** `crossroads` ("Networking and cost",
  `art/crossroads/`) is four buildings, each from its own culture, on the front
  corner, the plot beside the church and two former parks along the highway
  (`CROSSROADS` in `cityGrid.ts`). A park listed in `STREETS` is outside the
  mix, so building on one that way moves nothing. No street plot is spare now.
  The front corner's building stays low, since the city stands behind it.
- **The 3D city is lifted from the SVG art.** Everyone gets it;
  `?3d=0` keeps the SVG map.
  `scripts/model/` renders `CityMap` at build time with `art/record.ts`
  listening, so each 2D point the kit projects remembers its 3D one, and
  `lift.ts` turns every drawn shape into triangles. `pnpm model` (part of
  `dev` and `build`) writes the git-ignored `src/scene/generated/city.model`.
  New art needs nothing extra if it is drawn with the kit. A shape the kit
  did not project is laid on the surface behind it or stands up facing the
  viewer, so look at a new building at `/` as well as at `/?3d=0`.
- **The SVG map stays in charge.** `useCityScene` asks for the scene's files
  once the map is up and builds it once the browser is idle, and any failure (no WebGL 2, software
  WebGL, data saver, a bad model, a lost graphics context) leaves or brings
  back the SVG. 400ms after the 3D is ready `CityMap` sets `data-bare`: the
  drawing leaves the DOM, while the same building buttons, labels and
  robot group stay. Their tap areas come from the model
  (`scene/outlines.ts`). `lib/camera.ts` is still the only camera; the scene
  asks for it before every picture. `CityScene.ts` is the only file that
  imports `three`, and `scene/light.ts` the only place with light colours.
  Under reduced motion it draws only when something changes.
- **Two cities, one map.** A second city stands
  across the desert: 282 AWS services in 23 quarters, called "Cloud City" on
  screen (`AWS_NAME`) and `aws` in the code. A `Town` (`towns/town.ts`) is all
  the map, camera, robot and cards know of a city, in world tiles, so
  neither knows of the other; a `TownDrawing` is how it looks without 3D.
  Building ids are unique across the map: a service's is `aws/<slug>`.
  - Everything lives in `towns/aws/`. `services.ts` lists the services and
    `layout.ts` deals them plots. Every quarter has buildings of its own, 82 in
    all: a landmark and up to three more. `KINDS` (`kinds.ts`) says which
    service stands in which: a digit a service, in the order of `services.ts`.
    They are plain solids in `scripts/model/quarters/` (`kit.ts` and
    `shapes.ts` have the shapes, the other files the buildings, `quarters.ts`
    joins them), put in from back to front, and no SVG art; `TOPS` holds their
    heights, which a test compares with the solids. Their mesh casts its own
    shadow, so `aws.ts` sends no second copy for it. Only the trees, small parks
    and lamps are the first city's. `scripts/model/aws.ts` puts it all into
    `aws.model` for the 3D and one SVG picture a shape for the drawn map, at
    build time. The building of a service closed to new customers is faded. Look at a new building at `/aws/<id>/` by day and night, and
    with `?3d=0`. Its parts are numbered from `firstPart` 1000, past the first
    city's.
  - Nobody pays for the city without going there. Every page imports `gate.ts`
    (chunk `town-aws-gate`, about 11 KB: the skyline, the button, the links)
    once the map is up and the browser is idle, and an address under `/aws/` at
    once (`useTowns`). If it does not load, only a page under `/aws/` says so.
    `Travel.tsx` in it loads `town-aws` and
    the model on the way there, unpacked in a worker (`scene/unpack.ts`), and
    puts the right city in front. The service worker installs the gate for
    everybody, keeps the other files once fetched and a page under `/aws/` once
    opened, and never installs those.
  - Its code takes what it needs of the first load from `towns/lent.ts`, lent by
    `useTowns.ts`, and must not import the art, `devops.tsx` or a component
    itself: the bundler cannot merge a module that two chunks import, and every
    visitor would pay. `import type` is fine. A test of that code
    imports `@/components/useTowns` first.
  - `towns/aws/stand.ts` adds it to the running scene, a part a frame, with
    the scene's own `workshop`, so it needs no Three.js import.
  - The cards' texts are `towns/aws/cards.json`, one card a line. To edit one,
    change its line; `cards.test.ts` holds the lengths, the links and the match
    with `services.ts`. `pnpm cards` (part of `dev` and `build`) writes
    a file a quarter and `keywords.json` into the git-ignored
    `public/towns/aws/cards/`; a card fetches its quarter's when it opens
    (`useServiceText.ts`). Only pages, build scripts and tests import
    `cards.json`: in a script it would cost 60 KB or more.
  - A card shows its service's logo, one of Amazon's own files in
    `towns/aws/logos/`, unchanged; `logos.json` says which. `pnpm cards` puts
    each at `/towns/aws/logos/<service>.svg`. Read `towns/aws/LOGOS.md` before
    you change how they look.
  - `lib/addresses.ts` turns an address into a city and a building and back.
    `/aws/` opens on Cloud City and `/aws/s3/` on S3; both are static pages,
    and `app/sitemap.ts` lists them all. The first load knows an address but no
    service's name.
  - A new service needs its name in `services.ts`, its digit at the same place
    in `KINDS`, its logo, and its card, checked against Amazon's own page before
    it is merged: no page says any more that a card is unchecked. Mark a service
    `closed` in `services.ts` once it takes no new customers.
  - A page under `/aws/` carries its text as markup (`ServicePreview.tsx`) on a
    cover, `components/Arrival.tsx`, over an `inert` map. The camera jumps
    there once the city is in front, and the cover goes. If the city does not
    come, the cover stays, with Try again and the way to DevOps City. Offline,
    a page never opened is answered by the map's own, which arrives by its
    address without a cover text.
  - `related.ts` pairs a service with the DevOps cards that cover it. Both
    cards then end in links to each other (`Across.tsx`).
  - Its cars are the `cloud-` loops in `lib/traffic.ts`, driven by the same
    `useTraffic`. `inCloudCity` tells them apart: they show only while Cloud
    City is in front or, in the 3D, once it stands, never on the skyline.
  - When the journey there fails, the button brings the traveller home. Someone
    who panned back or used Back is left where they are.
  - `?fps=1` shows the frame rate and the longest pause.
- **The city ships no photographs.** `scripts/without-photos.mjs`, a webpack
  loader, leaves each card's `image.src`, `image.alt` and `cardNumber`
  out of the bundle, since the city shows only the drawings and no numbers. It stops the build when a card is written
  so that it cannot find them.
- **The 3D has a budget.** `scripts/size.test.ts` holds the first load to
  228,000 bytes, and Three.js, scene and model to 249.6 KB
  together. The second city's model has 94 KB of its own. It reads `out/`, so run it after a build. `scene/quality.ts` lowers
  the pixel density when a device drops under 30fps. The `chromium-3d`
  Playwright project runs the suite on the 3D city with software WebGL; the
  others run with WebGL off. `perf.spec.ts` has a project of its own,
  `speed`, which starts when the others have ended so nothing shares the
  machine with it, and goes by the middle of three pans. CI runs the suite in
  two parts on two machines, `test:e2e:flat` and `test:e2e:3d`, the 3D one test
  at a time: a slow runner draws a picture a second or fewer.
- **Two deploys from one `main`.** `deploy-city.yml` gates, builds and
  publishes the city through `infra/envs/city-prod`; `deploy.yml` ignores
  paths only the city uses. `packages/**`, the lockfile and `infra/modules/**`
  deploy both. `city/deploy.test.ts` holds the two path filters to that.
- Any type of building may be drawn, places of worship included (the owner's
  decision, 2026-12-25; older specs and plans that say "civic and domestic
  only" are out of date on this). Every building still teaches one concept, is
  grounded in references for its real tradition
  (`docs/superpowers/assets/devops-city/references.md`), and has no costumed
  people or caricature. The visual reference (designed-to-scale) is a style
  cue only: no assets or code from it.

## Infrastructure

`infra/bootstrap/` (state bucket + lock table) is applied once, by hand, and is
separate from `infra/envs/prod/`, which composes `modules/domain` (existing
`nghuy.link.` zone lookup + us-east-1 ACM cert) and `modules/frontend`
(private versioned S3, CloudFront + OAC, security headers, 404 behavior).
The parent hosted zone is external shared infrastructure — Terraform reads it
and manages only `tcg.nghuy.link` records. `infra/envs/city-prod/` is a second
root composing the same two modules for `city.nghuy.link`, with its own
state key (`city-prod/terraform.tfstate`) and the modules' `project` input set
to "DevOps City" for tagging. Buckets are versioned with no `force_destroy`, so
teardown is a documented manual sequence (`infra/README.md`).

Deploy (`.github/workflows/deploy.yml`, push to `main`) runs as four staged
jobs: `preflight` fails in seconds when a variable or the role ARN is missing;
`frontend` is the pnpm gate and ends by uploading `frontend/out` as the
`static-export` artifact; `deploy` holds the protected `production`
environment and the only `id-token: write` in the file, and does OIDC apply →
validates that `site_url` matches the `SITE_DOMAIN` variable → downloads that
artifact → `s3 sync --delete` (holding back `sw.js`) → CloudFront
invalidation, awaited → `sw.js` published last → HTTPS smoke check;
`notify` runs `if: always()` and writes the stage roll-up to the job summary
and to Slack. The export is built once and published as tested — the AWS stage
has no Node in it to rebuild with. `notify` never fails the run: the Slack post
is `continue-on-error`, and with no `SLACK_WEBHOOK_URL` secret it skips and
says so. `tcg.nghuy.link` serves the deck (it was redirected to the city
from 2026-12-17 to 2026-12-19), and the deploy's smoke check fails if `/`
answers with a redirect. The frontend module's `redirect_to` stays available
and unused: it retires a site with a 302 to its successor and answers
`/sw.js` with a worker that unregisters an installed copy (see
`infra/README.md` → "Retiring a site"); `frontend/redirect.test.ts` runs that
function's code. PRs run `.github/workflows/quality.yml`; the Terraform plan job only
fires when `infra/**` changed. Auth is OIDC role assumption only — never add
AWS keys.

## Working conventions

Changes here follow a spec → plan → implementation trail under
`docs/superpowers/`: an approved design in `specs/YYYY-MM-DD-<slug>-design.md`
and a task-by-task plan in `plans/YYYY-MM-DD-<slug>.md`. For a non-trivial
feature, read the latest of both before coding, and treat the plan's "Global
Constraints" as binding. Commits are conventional-commit style and small
(`feat:`, `fix:`, `test:`, `docs:`, `ci:`). Work and commit directly on `main` —
this repo does not use feature branches. Pushing `main` deploys to production,
so push only when asked.

Adding a concept card: commit an optimized local WebP under
`packages/concepts/images/`, record its source/license in
`packages/concepts/images/ATTRIBUTION.md`, append one `ConceptCardData` object with a
unique `id` and card number — its copy inside the reading budget the
content-contract test enforces (definition ≤ 200 characters, component names
≤ 40, each component ≤ 130, each step ≤ 150, ≤ 960 in all), which is what keeps
a card readable at a glance — then extend both the content-contract test
(`packages/concepts/src/conceptCards.test.ts`) and the e2e image/title tables in
`e2e/concept-deck.spec.ts`. A card needs artwork for both themes: the WebP
photograph plus a hand-authored `*-sketch.svg` line drawing at the same
`/images/` path stem, each with its own `alt`, because `CardFront` mounts both
and CSS shows whichever the active `data-theme` calls for. Any new markup
styles itself from the theme tokens, so it works in both themes without a
second pass.

The sketch drawing has to survive a crop in *both* directions. The artwork
window fits with `cover` and changes aspect with the viewport, so a 320px card
crops the sides of the `0 0 278 220` viewBox while a wider one crops the top and
bottom — sizing for either alone clips the drawing on the other. Compose it
portrait, keep the content inside roughly `x 38..240` and `y 19..201`, and scale
the wrapper `<g>` down (0.88 on Terraform State, against ~0.94 on the cards
drawn before both crops were measured) until nothing important sits near an
edge. Screenshot the real card at 320px and at ~480px before committing; the
Playwright suite asserts that the drawing loads, not that it is intact.

The WebP crops too, but only sideways: the window keeps the full 1350px height
at every width and takes a centred horizontal band of the 2400px frame —
roughly `x 574..1826` at 320px, against `x 138..2262` from 480px up. What
belongs in that middle half is the *subject*, not the composition's bounding
box. Kubernetes Pod shifts its whole scene left for exactly that reason: the
pod itself sits centred, and the discarded pod beside it is what a phone loses.

The site is an installable PWA (see `docs/architecture.md` → "Installable
App"). `pnpm build` runs `scripts/build-sw.mjs` after `next build`, which writes
`out/sw.js` with the export's file list and a content hash inlined — so a new
file under `public/` is precached with no change to the worker. The worker is
hand-written in `scripts/sw-template.js`; it is registered only in production
builds, so `pnpm dev` never has one. Icons are committed PNGs rendered from
`public/icons/*.svg` by `node scripts/generate-icons.mjs` — rerun it after
editing a source. `THEME_COLORS` in `src/lib/theme.ts` repeats each theme's
`--paper` for `<meta name="theme-color">`, and a unit test holds them equal.
Below 1024px every search control is a 44px target and the field types at
16px, or iOS zooms the page into it; `e2e/pwa.spec.ts` asserts both. The shell
pads top and bottom by the *larger* of the two safe-area insets, so the card
stays centred under a notch taller than the home indicator; Chromium can
emulate the insets (`Emulation.setSafeAreaInsetsOverride` over CDP), and the
notched-phone spec in `e2e/pwa.spec.ts` measures it — macOS screenshots alone
cannot, because a browser tab has none.

The frontend ships only `next`, `react`, and `react-dom` as dependencies —
icons are inline SVG, there is no state library, and no runtime asset is
fetched from a third-party host. Keep it that way unless a spec says otherwise.
