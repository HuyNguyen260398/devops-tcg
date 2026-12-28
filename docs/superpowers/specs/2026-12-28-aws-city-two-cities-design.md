# AWS city, step 2: two cities on one map

Date: 2026-12-28. Status: proposed, waiting for Huy's approval.

Step 1 passed: Huy's iPhone held 60 frames a second in every test (`2026-12-26-aws-city-speed-proof-design.md`). This step puts the second city on the real map, behind a test address, with plain buildings. The whole plan is in the project's doc "A second city for AWS services: plan".

"Cloud City" below is a working name. Huy has not chosen the name yet, and nothing here depends on it.

## Intent

Make the live site able to hold two cities, and let Huy walk around the second one on the real site before any of its art is drawn. Everyone else sees no change.

## Goals

- `https://city.nghuy.link/?aws=1` shows both cities on one map, 28 tiles of desert apart, joined by the highway.
- Without `?aws=1` the site looks, behaves and loads as it does today.
- The new city has its full layout: 282 plots in 23 quarters, 14 small parks, and the central park with its fountain, 40 trees and lawns as Huy approved it.
- A visitor who never goes to the new city never downloads it.
- Panning holds 30 fps on Huy's phone, with no pause over 100 ms, on the way to the new city included.

## Non-goals

- The real art, the service cards and a page for each service. Those are steps 3 to 5.
- Cars that live in the new city. They come with the first real quarters.
- A third city. The code takes a list of cities, but only these two are designed for.

## What Huy will see at the test address

- **On arrival** the map opens on DevOps City as today. The highway leads south-east to the new city, which stands as a skyline of plain blocks until it has loaded.
- **A travel button** joins the map controls: "Go to Cloud City", and "Go to DevOps City" from the other side. It flies the camera down the highway. Panning or zooming over there by hand works too.
- **Zooming out** goes far enough to see both cities at once. "Show the whole city" still fits the city you are in.
- **In the new city** each service has a plain building in its quarter's colour, as on the speed test page. Picking one shows a small card with the service's name and quarter, and Previous and Next go round the quarter.
- **The robot** is in the city you are in. When you travel, it is waiting on the central park's plaza. It walks to doors and along streets as it does today.
- **Search** lists the city you are in, with a switch to the other one at the top.
- **The highway's cars** drive through both cities, slowly in town and fast in the desert.

## Approaches

- **One map, each city its own download (proposed).** One camera and one 3D scene hold both cities. DevOps City loads as today, and the new city's layout, names and 3D file load only when someone heads there. The cost is that code written for one city has to be told which city it is working on.
- **One bigger city in one file.** The least new code, but everyone would download both cities, and the drawn map has no room: it already uses about 7,680 of its 8,000 elements. This breaks the speed rules.
- **Two separate maps with a jump between them.** The safest for speed, but the cities would not stand next to each other, which is what Huy asked for.

## How it works

### Cities as data

A new `Town` type holds everything the code now reads from global constants: the origin and size, the grid of plots, roads, doors, spawn tile, placements, bounds and props. DevOps City becomes the first `Town`, with the same values. The new one lives in `city/src/towns/aws/` and is reached only through a dynamic import.

The road, walking, painter's order and prop functions take a `Town` instead of importing `CITY_SIZE`. Building ids are unique inside a town only, so anything that crosses towns uses the town and the id together.

### Place and layout

The new city sits at column 72, row -8 and is 68 by 44 tiles. Its layout is the speed test's: 11 by 7 blocks of four plots, six tiles from block to block, inside a two-tile ring road. Quarters follow each other in a snake, so each one stays together. The highway runs through as its rows 10 and 11.

The desert is dealt from its fixed seeds exactly as now, and then whatever stands in the new city's way is left out: 7 rocks, 33 bushes and 6 poles. Nothing else moves. This filter applies at the test address only.

### Loading

The new city starts loading when the travel button is pressed, when the middle of the view comes closer to it than to DevOps City, or when search switches to it. The skyline is a list of plain blocks of a few kilobytes and loads with the test address.

The 3D file is unpacked and handed to the graphics chip in slices across several frames, so the camera keeps moving. The blocks fade into the buildings once all is ready. If loading fails, the blocks stay, a short message says so, and the travel button tries again.

### 3D

Each city is one merged mesh from its own file, made by the same `pnpm model` step. The file format's building number grows from one byte to two, since one byte stops at 255. Each city has its own ground shade picture. The sun's shadow area follows the city in front and does not cover the other.

Once both are loaded, both are drawn in full. If the phone test shows that is too slow, the city farther from the middle of the view goes back to plain blocks, which is the arrangement that already passed at 60 fps.

### The drawn map

Where 3D does not run, only the city in front is drawn. The other is one flat skyline picture. The new city draws each building as one small picture, made at build time once per building type, because live drawings failed the speed test and pictures passed.

Only the city in front has its building buttons on the page. A keyboard or screen reader user therefore tabs through one city, not 381 buildings, and hears "Arrived in Cloud City" after travelling. Under reduced motion the camera jumps instead of flying.

### The highway

The road's length, the slow stretches and the places where a car must hold are worked out from the list of cities, not from one. With one city in the list the result is exactly today's.

### Addresses and offline

`?aws=1` is read once, when the page loads. Picking a building in the new city does not change the address yet. The real `/aws/<service>/` pages come with the cards in step 3.

The offline worker leaves the new city's files out of what it stores at install, and keeps them once someone has opened them.

## Limits the tests hold

- The normal address: the first load grows by at most 1 KB, the existing 3D limit stays at 249.6 KB, and the map's markup is the same as before the change.
- The new city's 3D file: at most 90 KB. The speed test's was 75 KB without the park's trees and fountain.
- The drawn map: at most 2,500 elements for the new city, at 30 fps on the four times slower CPU.
- The new city's layout: every service placed exactly once, no two plots overlapping, every door reachable from the spawn tile, no plot paved, quarters unbroken, and nothing of the desert or highway in the way.
- The highway: twenty minutes of driving with both cities, and no two cars meet.
- Every existing test passes with no change to what it expects.

## Order of work

1. **First pull request: make room.** The code learns about a list of cities, with only DevOps City in it. Nothing changes for anyone.
2. **Second pull request: the new city behind `?aws=1`.** Layout, central park, loading, travel, robot, search and drawn map.
3. **Huy's phone test** at the test address. It passes at 30 fps with no pause over 100 ms. Step 3 starts only after that.

Merging either one deploys the live site, so each waits for Huy. To undo the second, revert it; nobody without the test address will have seen it.

## Not known yet

- How long the phone pauses when the new city arrives mid-journey, and the speed with both cities in full detail. The phone test answers both.
- The download size of the building pictures for the drawn map. The build measures it, and the limit is set from that.

## Needed from Huy

- Approval of this design.
- The name, before the second pull request puts it on a button. "Cloud City" is the suggestion, with "a guide to AWS services" beside it, because Amazon's trademark rules do not allow AWS in a product's name.
- `flash-cards/page/cards.json` from the aws-cheetsheet project, before step 3.
