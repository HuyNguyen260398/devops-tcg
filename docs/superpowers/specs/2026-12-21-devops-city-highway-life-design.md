# DevOps City: traffic on the highway and wildlife in the desert

## Intent

The desert round the town (2026-12-21 desert design) is scenery that never
moves: the highway is empty and the sand is bare. Huy asked for cars that
go in and out of the city along the highway, and for wildlife habitats out
in the desert, so the outskirts feel lived in, in the same *Cars* / Route 66
spirit as the desert itself.

A throwaway draft was shown on 2026-12-21 (screens in the project files
under `devops-city/highway-wildlife-draft/`) and Huy chose "build it as
drafted".

## Goals

- Cars drive the highway both ways: in from the north-west and on through
  town to the south-east, and back. Four cars a direction.
- Out in the desert they drive fast (7 tiles a second) and slow to the
  town's `CAR_SPEED` within 4 tiles of the ring avenue, over 14 tiles.
- Inside the ring the highway is a town street, and the town's loops cross
  it (the ring avenue) and share it (the roads round the Town Square).
  Town cars never wait. A highway car gives way: before each stretch of its
  lane where a town car can come within the closest-gap of it, it holds,
  and goes only when it can drive the whole stretch at town speed without
  coming near a town car, and has room past it.
- No two cars ever meet (Manhattan gap > 0.95 tiles), town or highway,
  checked over at least twenty minutes of driving.
- Deterministic: the same load drives the same, from a fixed-step
  simulation started with the town's clock.
- Under reduced motion the highway cars wait where they start, like the
  town's.
- Four wildlife habitats on the sand, each a small scene:
  - a watering hole: a pond in a grass ring, palms, reeds, three pronghorn;
  - a prairie dog town: burrow mounds, some with a prairie dog up;
  - a saguaro stand with a hawk's nest on the tallest, and two hawks
    circling over it;
  - a coyote den: a rock with a den mouth, one coyote sitting, two lying.
- Every habitat keeps clear of the city (3 tiles), the highway (2 tiles)
  and every landform (2 tiles). Scrub keeps off them.
- Habitats are drawn among the landforms in depth order, in the same two
  passes as the desert, so a rock in front of one covers it and one behind
  does not.
- The hawks are the only animals that move, on a SMIL path, and only when
  the traffic moves (not under reduced motion).

## Non-goals and anti-goals

- Highway cars do not turn off into town streets; town cars do not leave
  town. The town's loops and their timing are unchanged.
- No traffic lights, no queueing animation: a car simply stops at its hold
  line.
- Habitats are scenery only: not clickable, not walkable, no labels.
- No new dependencies; theme tokens only.
- The map stays within the 8,000-element budget, and `perf.spec.ts` still
  holds 30fps on a throttled phone, walking or not.

## Approaches

1. **Constant-speed cars straight through** — simplest, but the highway
   and the town loops are not commensurate, so sooner or later a highway
   car drives through a town car at a crossing. Rejected.
2. **Highway cars stop at the town's edge** (vanish or turn round) — no
   conflicts, but they would not go in and out of the city. Rejected.
3. **Give way at hold lines** (chosen) — a small deterministic simulation;
   town cars keep their closed-form loops, highway cars yield to them.
   Proven by sampling twenty minutes of traffic in a unit test.

For wildlife: drawn scenes at fixed spots (chosen), against seeded
scattered animals (harder to keep readable and clear of rocks) or animals
that wander (more motion than the phone budget wants; offered as a
variant, not taken).

## Design

- `city/src/lib/highway.ts` (pure): `LANES` (in: row `HIGHWAY_ROW + 1.5`,
  heading `se`; out: row `HIGHWAY_ROW + 0.5`, heading `nw` — cars keep
  right as in `traffic.ts`), `TRIP`, `speedAt(col)`, `zonesOf(lane)`
  (found by sampling every town car over one lap), `HIGHWAY_CARS`,
  `startHighway()`, `stepHighway(state)`, `advanceHighway(state, s)`,
  `highwayStance(state, i)`. A car wraps from the far end of its trip back
  to the start, 400 tiles out, out of view.
- `useTraffic` drives town and highway cars in one frame loop and exposes
  `VEHICLES`; `CityMap` slots them in the painter's order like the town's.
  A fourth car colour `--car-3`.
- `city/src/lib/wildlife.ts` (pure): `HABITATS` (kind, name, centre,
  radius), `inFront`, `clashes(h)`, `onHabitat(tile)`, `SCRUB_CLEAR`.
- `city/src/art/town/Wildlife.tsx`: `HabitatArt`, drawn by
  `DesertBehind`/`DesertInFront`, which take `moving`.

## Left to the builder

Exact drawings, colours and positions within the above, tuned by
screenshot.
