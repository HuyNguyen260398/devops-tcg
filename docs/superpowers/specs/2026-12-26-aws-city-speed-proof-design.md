# AWS city, step 1: speed proof

Date: 2026-12-26. Status: draft, waiting for Huy's approval. Huy chose "Every service, shared building set" on a card on 2026-12-26. The whole plan is in the project's doc "A second city for AWS services: plan"; this spec covers its first step only.

## Intent

Find out whether a second city of 282 buildings, down the highway from DevOps City, holds 30 frames a second on Huy's phone. We want the answer before any art is drawn or any of the live site changes.

## Goals

- A page Huy opens on the phone, with both cities to scale, and one button that runs the test and shows the results.
- Numbers for the 3D city on a real phone, and for the drawn map in the cloud container.
- The size of the new city's 3D file when repeated buildings are stored once.

## Not in this step

New art, the AWS cards, links, search, the road sign, cars in the new city, and any change to city.nghuy.link. No code from this step is merged. What it teaches goes into the design of step 2.

## Approaches

- **A draft page beside the site (picked):** a private page that bundles the real scene code (`city/src/scene`) and the real city model with the test city. Nothing is deployed. The 3D city was first tested this way.
- **The live site behind a test address:** closest to the real thing, but puts throwaway code on `main` and in every later build.
- **Measure only in the container:** quickest, but the container has no graphics chip, so its 3D frame rate says nothing about a phone.

## The test city

- 68x44 tiles with its top corner at column 72, row -8. The highway's rows (10 and 11) run through it as a street. It has 11x7 blocks of four plots, a square of three blocks in the middle, 282 buildings and 14 parks.
- Buildings are stand-ins with the weight of finished art, because plain blocks would be too light to prove anything. 82 of today's DevOps buildings stand for the 82 shared drawings, tinted by quarter and repeated until all 282 plots are filled.
- Each stand-in is stored and sent to the graphics chip once, then placed many times (`InstancedMesh`). If that is slower on the phone than one merged mesh, the page can switch to the merged one.
- The seven rocks and the scrub in the way are left out after the desert is dealt, so nothing else in the desert moves.

## One city at a time

- The city nearer the middle of the screen is drawn in full. The other is a skyline: walls and roofs in flat colour, without shadows, edges or small details.
- The change happens halfway along the highway, where neither city fills the screen.
- When both are in view far out, both are skylines.

## What is measured

| Test                                                                           | Where       | Passes when                                                 |
| ------------------------------------------------------------------------------ | ----------- | ----------------------------------------------------------- |
| Pan over DevOps City, as today                                                 | Huy's phone | It is the baseline                                          |
| Pan over the new city                                                          | Huy's phone | 30 fps on average, allowing 29.5 as `scene/quality.ts` does |
| Zoomed out with both in view                                                   | Huy's phone | The same                                                    |
| Travel from one city to the other                                              | Huy's phone | The same, with no pause over 100ms                          |
| Pan the drawn map of the new city, four times slower CPU, middle of three pans | Container   | 30 fps, as `perf.spec.ts` asks today                        |
| The new city's 3D file                                                         | Container   | Reported against the plan's estimate of about 95 KB         |

The page shows each test's average, its slowest second and the pixel density it ended on.

The drawn map is tested with each drawing defined once and placed with `<use>`, and must stay within 8,000 elements.

## If it fails

Try these in order, and test again after each: fewer pixels on phones, no edges on repeated buildings, small details hidden sooner. If it still fails, the city itself gets smaller, and that choice goes back to Huy.

## Calls made here

- Stand-ins are today's buildings rather than the plain blocks the plan mentioned.
- The robot stands still, and no cars drive in the new city. Cars there are step 2's question.
- The page is private to Huy and is replaced, not kept, when step 2 starts.
