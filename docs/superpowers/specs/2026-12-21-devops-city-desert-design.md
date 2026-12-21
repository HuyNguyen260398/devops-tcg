# DevOps City: the desert round the town

## Intent

Zoomed out, the city floats on blank paper, and the space around it reads as
not part of the map. Huy wants the surroundings to feel like the town in the
movie *Cars* (Radiator Springs on Route 66): one road in and one road out,
and outside the town nothing but desert, mesas and mountains. The road comes
in from the north-west, crosses the town and leaves to the south-east.

Reference pictures (Route 66 town from the air, Radiator Springs, a desert
highway) are in the project files under `devops-city/outskirts-draft/`.

## Goals

- No blank paper at any zoom or pan: the map's background is sand.
- One highway. It continues the city street along the Town Square's
  north-east side (row lane 3, rows 10–11) out of both sides of the ring
  avenue: up-left on screen (north-west) and down-right (south-east), 400
  tiles each way, so it runs off every view. Asphalt like the city's roads,
  a sandy shoulder, white edge lines and a double yellow centre line.
  Telegraph poles every five tiles along its north side for the first 60
  tiles, and a "Welcome to DevOps City" board by it as it comes in from the
  north-west.
- The ring avenue's sidewalk opens where the highway meets it.
- Mountain ranges (chains of peaks) on the far side of the city, at least
  24 tiles out (placed 26–48), mesas and buttes scattered from 8 tiles out
  with every point of their outline at least 6 tiles clear of the city, sagebrush and
  stones on the sand. All of it from a fixed seed, so it is the same on
  every load.
- Nothing tall in front of the city: a landform nearer the viewer than the
  city is at most 1.8 tiles high, so it never hides a building.
- Nothing stands on the highway: landforms keep 3 tiles clear of it, scrub
  0.6.

## Non-goals and anti-goals

- No repeating grid of empty plots (draft 1, rejected).
- The desert is scenery only: the robot cannot walk it, cars do not drive
  the highway, and a click on the sand does nothing.
- The camera's fit, clamp and zoom range are unchanged.
- No new dependencies; plain React SVG with theme tokens, like the rest of
  the map.

## Approaches

1. **Repeated empty blocks** of 2×2 plots and roads round the city. Built
   as draft 1; rejected by Huy in favour of the desert.
2. **Desert, landforms and one highway** (chosen). Approved on the draft
   on 2026-12-21.
3. Landforms only at the horizon, or fewer larger ones: offered as
   variants of 2 on the same card; Huy took the draft as it was.

## Design

- `city/src/lib/outskirts.ts` (pure data): `HIGHWAY_ROW`, `HIGHWAY_WIDTH`,
  `HIGHWAY` (two column stretches), `EXITS` (the highway tiles touching
  the ring), `randomFrom(seed)`, `LANDFORMS`, `SCRUB`, `POLES`, `lift`.
- `city/src/art/town/Outskirts.tsx`: `DesertBehind` (highway, scrub, poles,
  welcome sign and landforms behind the city, drawn before the city's
  ground) and `DesertInFront` (what lies past the city's front edges,
  drawn after the buildings). Landform walls and peak faces are drawn only
  when they face the viewer, shaded with the art kit's face classes.
- `kerbPath(tiles, alsoPaved)` in `lib/roadShapes.ts` takes the exits so
  the ring's kerb stops across them.
- The city's raised ground slab goes: it would cut the highway at the
  ring. `.city-map`'s background becomes `--sand`.
- New tokens in `globals.css`: `--sand`, `--shrub`, `--desert-rock`,
  `--mesa`, `--mesa-band`, `--mesa-top`, `--range`, `--road-yellow`,
  `--welcome-board`.
- The map stays inside the 8,000-element budget (`CityMap.test.tsx`).

## Left to the builder

Exact shapes, counts and colours within the above, tuned by screenshot at
far, fit and mid zoom on desktop and phone.
