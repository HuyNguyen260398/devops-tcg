# AWS city, step 1: speed proof

Date: 2026-12-26. Status: done, passed on Huy's iPhone on 2026-12-28 at 60 frames a second in every test. Huy chose "Every service, shared building set" on a card on 2026-12-26. The whole plan is in the project's doc "A second city for AWS services: plan"; this spec covers its first step only.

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
- Below zoom 0.1, where a phone shows both, both are skylines. A wide screen can show both nearer than that, and then the nearer city stays in full.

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

## Results

Measured on Huy's iPhone on 2026-12-28 (iOS 18.7, 393 by 553 at 3x, in the Claude app):

- **Pass.** 60 fps in all six tests, both cities and the travelling between them included. The longest pause was 29 ms against a limit of 100. The 3D was ready in 2.0 seconds.
- One merged mesh was as fast as placing repeated buildings, so step 2 uses the simpler merged mesh.
- With both cities in view, the farther one was drawn as plain blocks. Both in full detail is not measured yet.

Measured in the cloud container on 2026-12-26. Its 3D is drawn without a graphics chip, so only the comparison between cities means anything there.

- **3D file:** 69 KB with each drawing stored once, 75 KB with all 282 written out. The zip finds the repeats by itself, so storing them once is worth little in download.
- **3D frame rate, no graphics chip:** the new city ran at 9 to 11 fps against 12 to 13 for today's. Placing repeated buildings was no slower than one merged mesh.
- **Drawn map with `<use>`: fails.** 15 to 22 fps on the four times slower CPU, against 56 to 59 for today's map in the same runs. Copying each drawing out in full gave 23 to 32 and 15,400 elements.
- **Drawn map with one small picture per building: passes** at 59 to 60 fps. The pictures were stand-ins of the right size, so their real download still has to be measured. Step 2 should use pictures for the new city wherever 3D does not run.
- The page builds the new city while it loads. On the real site that work happens on the way there, so its pause is not measured yet.
- A model holds at most 255 numbered buildings today (`parts` is one byte), so the new city needs a wider number.
