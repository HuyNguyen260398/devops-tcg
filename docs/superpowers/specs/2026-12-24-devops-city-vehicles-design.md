# DevOps City: more kinds of vehicle

## Intent

Every vehicle in the city is the same small car in one of four colours. Huy
asked for "more types of car", so the streets should show a mix you can tell
apart at a glance, in the 3D city and on the drawn map alike.

Huy named no kinds. The set below is a proposal, shown in pictures on the
pull request, and nothing goes live until Huy merges it.

## Goals

- Seven new kinds beside the car: taxi, delivery van, city bus, fire engine,
  pickup, camper and container truck.
- Each kind drives where it makes sense: the bus, taxis and fire engine in
  town, the container trucks and camper on the highway.
- The same number of vehicles as today (10 in town, 8 on the highway), so
  the phone draws no more objects than before.
- No two vehicles ever touch, now that they differ in length.
- The 3D city stays inside its limits: model under 90 KB, Three.js, scene
  and model under 220 KB together, first load within its 5 KB allowance.

## Non-goals

- No new roads, stops, sirens or sounds; no vehicle can be clicked.
- No change to speeds, to the loops, or to who gives way.
- No new dependencies. Colours are theme tokens.

## Approaches

1. **A kind per vehicle, drawn with the art kit** (chosen). The 3D model is
   lifted from the drawing, so one drawing serves both maps.
2. **Only new colours and roof parts on today's car.** Cheapest, but a bus
   the size of a car is not a bus. Rejected.
3. **Ready-made 3D models.** They would not match the drawn map, would need
   a licence each and would break the download limit. Rejected.

## Design

- `lib/fleet.ts` (pure) lists the `LOOKS`: a kind, and a colour for the
  car. `BODY` gives each kind its length and width in tiles, and
  `clearance` the space between two bodies. `CARS` and `HIGHWAY_CARS` name
  a look each, instead of a tone.
- `art/town/Vehicle.tsx` replaces `Car.tsx`. Art is written from tail to
  nose and turned to the four facings by one helper.
- The model holds one mesh a look and facing, in the order of `LOOKS`.
- **Length and corners.** A vehicle turns a corner at once, about its
  centre, so its nose reaches half its length past the corner. The outer
  lanes run beside the kerb, so only kinds up to one tile long drive there.
  The bus (1.4) and fire engine (1.3) keep to the inner lanes, whose nose
  room is the outer lane's near edge.
- **Giving way.** The highway's rule stays, but measures the space between
  bodies instead of between centres, so a truck waits for the room it needs.
  The hold lines are set for the longest vehicle in the lane.

## Left to the builder

Exact shapes and colours, tuned by screenshot, and which vehicle starts
where.
