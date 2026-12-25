# DevOps City: District Art (Phase 4) — Design

**Status:** draft for the owner's review, 2026-12-16.
**Parent spec:** `2026-12-15-devops-city-design.md` (Phases → 4).
**Live today:** the grey-box city at https://devops-city.nghuy.link. All 49
buildings are plain iso blocks, coloured by district with a roof hint. The
owner approved that layout and said the buildings are "too basic". This
phase replaces them.

## Intent

Make every building look like the thing its landmark name says it is. The
harbour master's house should read as a whitewashed island house above a bay.
A pod should read as a small fishing boat tied up at a berth. A learner who
recognises the picture should already be halfway to the concept. The layout,
camera, panel, URLs and accessibility stay exactly as they are. Only what is
drawn inside each building's plot changes.

## Goals

- A **shared kit of iso shapes** (box, flat roof with parapet, gable, pitched
  hip, cylinder, arch opening, door, window, outside stair, awning, hull) that
  every district builds from. A new building is then a composition, not
  hand-placed polygons.
- A **palette per district**, as theme tokens, in the same warm-paper style:
  thick warm-brown outline, flat pastel fills, one shade for the left face
  and one for the right.
- **One art component per building** (49 in the end). Each is drawn for its
  landmark, not one component per `BuildingKind`. "Boat at a berth" and
  "Boatyard" are both maritime, but they must not look alike.
- **District ground** that says where you are: water along the harbour's
  front edge, a moat for the castle, canal strips on the quay. Each is drawn
  once per district, as a few paths.
- **Helmsman Harbour first, as the style pilot.** It has only five buildings
  and the clearest metaphor. The owner signs it off before any other
  district is drawn.

## Non-goals

- No change to placement, plots, district sizes, the camera, the panel, the
  directory, deep links or the infrastructure.
- No animation. Moving boats and packets are Phase 5.
- No raster images or photo textures. Everything is SVG in the React tree,
  as now.
- No people, costumes or caricature. _(hard rule, from the parent spec)_
  These districts were also drawn without sacred buildings, so the harbour has
  none of the Cycladic blue domes, which are churches. The owner lifted that
  limit on 2026-12-25: any type of building may be drawn.

## How it is built

### The building shell stays, the art inside it changes

Today `GreyBuilding` does two jobs. It is the interactive wrapper (`role=button`,
name, `aria-pressed`, keyboard, selection ring, hover label) and it is the
drawing. Those split:

- **`BuildingShell`** keeps everything a test or a screen reader touches: the
  `<g role="button">`, the ring, the shadow and the label. It takes the art as
  a child, marked `aria-hidden`.
- **Art components** draw only. They get the plot's four ground corners and
  centre in screen space, plus the district's tokens, and return SVG. They
  declare their **top height** so the label can sit above the roof, which
  today comes from `roofRise`.
- A registry `BUILDING_ART: Partial<Record<conceptId, ArtComponent>>` maps
  each concept to its art. A concept with no entry falls back to today's
  grey block, so each district can land in its own PR while the rest of the
  city stays grey.

`BuildingKind` and `BUILDING_SHAPES` stay in place until the last district
lands, because the grey fallback uses them. Then they are removed.

### The kit

`city/src/art/kit.ts` holds pure functions from iso geometry to point lists
or path strings. They are built on `lib/iso.ts`, so the 2:1 projection is
written down in one place. `city/src/art/Kit.tsx` holds thin components that
apply the shared classes (`face-left`, `face-right`, `face-top`, `outline`,
`detail`) to those shapes. The shading stays CSS (`.shade-left` and
`.shade-right` today), so no component picks a darker colour by hand.

Each primitive is placed in **plot-local units**: a 2×2 plot is 2 tiles
wide, and heights are in tile heights. So a building is written as "a box
1.2 × 1.0 × 1.4 at (0.3, 0.4)", not in pixels. That keeps the art the same
size at every zoom and lets the kit check that nothing leaves the plot.

### Palette

Each district gets a small token family in `globals.css`, beside the
existing `--district-*` colour that the directory chips and the grey
fallback keep using:

| Token (harbour)                        | Use                                                 |
| -------------------------------------- | --------------------------------------------------- |
| `--harbour-wall`                       | Whitewash walls                                     |
| `--harbour-trim`                       | Aegean blue doors, shutters and boat hulls          |
| `--harbour-accent`                     | Ochre and terracotta for a second boat or an awning |
| `--harbour-stone`                      | Quay stone and steps                                |
| `--harbour-sea` / `--harbour-sea-deep` | Water and its edge                                  |

The exact values are chosen against the cream paper so that every outline
stays at about 3:1 against its fill. A unit test checks the art for
contrast. A test also scans the rendered art for any `fill` or `stroke`
that is not `var(--…)`, `none` or `currentColor`, which keeps hex out of
components as `CLAUDE.md` requires.

### Budget

- **Per building: up to 120 SVG elements**, up from 40. The parent spec
  planned for this.
- **Whole map: still 8,000.** 49 × 120 is 5,880, which leaves room for
  ground and labels.
- **Phone frame rate: still 30fps or better** on a 4× throttled phone
  (`e2e/perf.spec.ts`). The art PR for each district must keep that green.
- `CityMap.test.tsx` checks the per-building and whole-map caps, and
  `kit.test.ts` checks that every primitive stays inside its plot.

## Helmsman Harbour, the pilot

**Grounding:** Cycladic island harbours as working places. Cubic
whitewashed houses with flat roofs and low parapets, painted wooden doors
and shutters, outside stairs to the roof, stone quays with bollards. Also
the Milos _syrmata_: fishermen's boathouses cut in at sea level, each with
a brightly painted door, with the family's rooms above. Wooden _caïques_
(small fishing boats) tied up stern-first. Reference links (looked at, not
copied or traced) go in `docs/superpowers/assets/devops-city/references.md`
before any drawing starts:

- [Vernacular architecture of the Cyclades (ADF)](https://www.adfwebmagazine.jp/en/?p=267220)
- [Milos architecture (Aegean Islands)](https://www.aegeanislands.gr/?p=119156)
- [Syrmata fishermen houses, Milos (Greeka)](https://greeka.com/cyclades/milos/syrmata-fishermen-houses)

| Concept               | Landmark               | Drawing                                                                                                                                                                                                                |
| --------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kubernetes Cluster    | Harbour master's house | The tallest building in the district: two whitewashed cubes, one stepped back, with an outside stair to a roof terrace, a flagpole, and a balcony facing the bay. It overlooks everything, which is the control plane. |
| Kubernetes Node       | Quay berth             | A stone quay slab with bollards and steps down to the water, and a syrma boathouse behind it with a blue door. It is a place that boats are given and that holds them.                                                 |
| Kubernetes Pod        | Boat at a berth        | A caïque tied stern-first to a bollard, with a small wheelhouse and two crates on deck. The crates are the containers that share the boat.                                                                             |
| Kubernetes ReplicaSet | Boatyard               | A slipway with three identical small hulls on cradles, one half-painted, and an open-sided shed. It keeps N boats afloat.                                                                                              |
| Kubernetes Deployment | Shipwright's office    | A low whitewashed house with a big window and a drafting table, and a rolled plan propped by the door. It plans the refits that the boatyard carries out.                                                              |

**Ground:** the harbour island's front edge (bottom-right) becomes a quay
wall with water in front. The node berth and the pod's boat sit on that
edge. This may move those two plots to the waterline, which changes
`placements.ts` for the harbour only. The layout contract test still has to
pass. _(guess: if the plots can't move without breaking the 3×3 lanes, the
water is drawn inside the two plots instead)_

**What is reviewed:** screenshots of the harbour at zoom 0.6, 1.0 and 2.0,
on desktop and at 320px, attached to the pilot PR. It is reviewed in both
the closed state and with each building's panel open. The owner signs off on
the style (outline weight, palette, amount of detail) before the other five
districts start. _(owner)_

## After the pilot

One PR per district, in this order: Village (3), Quay (9), Relay (8),
Medina (10), Castle (14). The order goes from small to large, so the kit is
tested on easy cases first. Each district PR:

1. adds its reference links and shape notes to `references.md`;
2. adds its palette tokens;
3. adds its ground features;
4. adds one art component per building, each with its own tests;
5. attaches review screenshots in the same format as the pilot.

The last PR removes `GreyBuilding`'s drawing code, `BUILDING_SHAPES` and
`roofRise`, which are dead by then.

## Testing

- **Unit (Vitest):**
  - Kit primitives return the expected corner points, and stay inside the
    plot for any input within their documented range.
  - Each art component renders inside the budget, uses only token colours,
    and declares a top height that the label respects.
  - The shell keeps every existing interaction test green unchanged. This
    is how we prove the split changed nothing a user can touch.
- **Layout contract:** extended so that every concept's art is either in
  `BUILDING_ART` or deliberately on the grey fallback. After the last
  district, the fallback list must be empty.
- **E2E (Playwright):**
  - The existing suite still passes.
  - A new `art.spec.ts` checks that every harbour building's group holds
    more than the grey block's element count, so the art actually mounted.
  - It saves the review screenshots to `test-results/` for the PR. They are
    not asserted pixel for pixel, because the outline and anti-aliasing
    differ across machines.
- **Accessibility:** axe has no serious violations, and art is `aria-hidden`
  inside the named button, so each building's accessible name is unchanged.

## Risks

- **The art looks busy at low zoom.** Below a zoom of about 0.6, detail
  classes (`.detail`: windows, bollards, crates) are hidden by CSS, keyed off
  a `data-zoom-band` attribute that the camera already has the number for.
  Silhouettes and colour carry the far view.
- **Frame rate on phones.** The budget and the perf spec gate each district.
  If a district fails, its detail layer moves to the `.detail` class first.
- **Cultural care.** Every district gets reference photos before drawing,
  and the "no people, costumes or caricature" rule is checked in review.

## Decisions for the owner

1. **Approve the pilot approach.** That means a shared kit, one art
   component per building, the harbour first, and a sign-off before the
   other districts. _(recommended)_
2. **District cultures (still open from the parent spec).** The six cultures
   stay as listed unless you want to change one. This only has to be settled
   before that district's PR, not before the pilot.
3. **Old card artwork (still open).** The recommendation is not to use the
   TCG's photos and sketches in the city, so the city's art stays one style.
