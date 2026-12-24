# DevOps City: a sunlit 3D city in Three.js

Date: 2026-12-24. Status: approved by Huy on 2026-12-24, with the flat map first and the 3D after it.

Draft to try: https://claude.ai/artifact/159oa3JtyVKREwcH5mtLx6

## Intent

Huy wants the city to look better than flat SVG allows, on a different stack, and it must load fast on desktop and mobile. The city keeps everything it has: its buildings, layout, camera angle, cards, search, deep links and robot. What changes is how it is drawn: real sun shadows, soft shading, round trees and domes, and a day that can turn to dusk and night.

## Goals

- The first view of the city comes up as fast as it does today.
- Panning holds 30fps or better on Huy's phone.
- A new concept stays "one card object, one placement line and one drawing" in the existing kit. Nothing is modelled by hand in 3D software.

## Non-goals

- A free or rotating camera. The art draws only the faces the viewer sees, so the angle stays fixed.
- Imported 3D models, a physics engine, React Three Fiber or WebGPU.
- Any change to the TCG deck.

## Approaches

- **Flat map first, 3D after it (proposed).** Today's SVG city shows first. The 3D then loads in the background and fades in over it. The first load stays at about 166 KB, and about 210 KB more arrives once the reader can already see and use the map. The cost is that both ways of drawing stay in the code.
- **3D only.** Smaller in total, about 320 KB, but the reader looks at an empty page until all of it has arrived and started. This goes against the fast-loading requirement.
- **Our own small WebGL renderer.** About 110 KB lighter for the same picture. Huy chose Three.js over it: it is widely known and makes later 3D features easier.

## How it works

### The model is generated from today's art

A build script runs the existing art once and writes the 3D model from it.

- `art/kit.ts` already knows every point's place on the plot and its height before it flattens them to the screen. An export build wraps `project`, `box`, `gable`, `hip`, `cylinder`, `taper`, `dome`, `ball`, `ring` and `opening` to keep that information.
- Cylinders, domes and tree crowns become round solids. Boxes also get their hidden sides, for shadows only.
- A shape with no recorded height, such as a clock hand, is laid on the surface drawn just before it.
- Each point carries a colour from the theme tokens and one of four materials: plain, water, lamp or window.
- The output is one gzipped binary file, about 94 KB, which Next publishes with a hash in its name. It is built before `next build`, is git-ignored like the copied images, and is never edited by hand. It is gzipped by us because CloudFront does not compress unknown file types.

The draft lifts about 87% of shapes exactly. The rest are small details and the desert animals, which stay flat cut-outs unless they look wrong.

### The scene

- One merged mesh for everything that does not move, so it takes few draw calls.
- An orthographic camera 30 degrees up, which matches the 2:1 map exactly. `lib/camera.ts` stays the only camera, and the scene reads its x, y and zoom.
- One sun with a shadow map drawn once, since the city does not move. It is 2048 pixels wide on phones and 4096 on desktop.
- Soft shade at the foot of walls, from a height picture of the city drawn once at start.
- Thin edge lines worked out on the device after the first frame.
- Cars, the robot and the windmill's sails are separate meshes. `lib/traffic.ts`, `lib/highway.ts` and `lib/walk.ts` still decide where they are.

### The SVG map stays as the layer people touch

The canvas sits under the SVG. When the 3D is ready, the SVG stops drawing its art and keeps each building's button, label and selection ring.

- Keyboard, screen reader, tap targets, deep links, the card above the building and the end-to-end selectors keep working as they do now.
- A selected or hovered building lifts in 3D as it does today.
- Panning then moves a much lighter SVG, so it should cost less than today.

### Loading

1. The page loads as today and shows the SVG map.
2. Once the map is on screen and the browser is idle, it fetches the Three.js chunk and the model together.
3. The scene compiles and draws its first frame off screen, then fades in. Under reduced motion it swaps with no fade.
4. If WebGL 2 or the browser's own gzip reader is missing, the fetch fails, the graphics context is lost, or the browser asks to save data, the SVG map simply stays.

`three` is a new dependency of `city/` only, pinned to an exact version. This is the spec that `CLAUDE.md` asks for before adding one. The content security policy already allows everything the scene needs. The service worker caches the new files, so the installed app shows 3D offline.

### Time of day (proposed)

The city opens in daylight. A map button steps through day, dusk and night, and the choice is remembered on the device. At dusk and night, windows, street lamps and headlights light up.

### Keeping phones smooth

- Pixel density is capped at 2.
- If the average over two seconds falls under 30fps, density drops to 1.5 and then 1.
- Drawing pauses in a hidden tab. Under reduced motion it draws only when something changes.

## Measured on the draft

| | Size, compressed |
| --- | --- |
| Three.js, only the parts used (version 0.187.0) | 111 KB |
| 3D model, gzipped | 94 KB |

On a simulated slow phone with a 1.6 Mbit/s connection, the draft showed the flat map after 1.6 seconds and the 3D after 4.3. The draft page is lighter than the real site, so the real times will be longer. The test machine has no graphics chip, so **frame rate on a real phone is not yet known**. The Pan test on the draft page measures it.

## Contracts

- The JavaScript loaded before the map shows grows by no more than 5 KB over `main`.
- Three.js, scene code and model together stay under 220 KB compressed.
- Three.js is never in the first load; a test reads the build output to hold this.
- Every concept has its own part in the model, and a missing one fails the build.
- The model is the same on every build from the same source.
- The camera match is a test: the four corners of the city land on the same pixels in SVG and 3D, within one pixel.
- Existing city unit and end-to-end tests pass with 3D on. The accessibility suite runs with 3D on and off.
- With WebGL 2 turned off, the city works exactly as today.

## Order of work

1. Confirm the frame rate on Huy's phone, with the draft now and again on the real city behind the switch before it is turned on. Below 30fps, stop and rethink.
2. The model exporter and its tests.
3. The scene behind `?3d=1`, with the camera match test.
4. Cars, robot, sails, and building lift.
5. SVG as the touch layer, loading order, and fallbacks.
6. Time of day.
7. Turn it on for everyone, then update `CLAUDE.md` and the architecture notes.

Each step is its own commit and leaves the live city working. Steps 2 to 6 change nothing a reader sees.

## Left to the builder

The binary format, exact light colours, the shader details, and file names under `city/src/scene/`.
