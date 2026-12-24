# DevOps City in Three.js Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fade a sunlit 3D city, drawn with Three.js, over today's SVG map once that map is on screen.

**Architecture:** A build script runs the existing art with a recorder switched on and writes one model file. `CityMap` mounts a canvas under the SVG, and an idle import loads the scene and the model. When the scene has drawn, the SVG drops its art and stays as the transparent layer that people touch. Every failure leaves the SVG map as it is.

**Tech Stack:** Next.js 14 static export, React 18, Three.js 0.187.0, esbuild (build script only), Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-24-devops-city-threejs-design.md`

**Working draft:** `/mnt/project-files/devops-city/graphics-drafts/` holds the drafts the numbers came from: `source/rec.ts` and `source/extract.tsx` (lifting shapes to 3D), `source/enc.cjs` (packing), `threejs/city3d.ts` (the scene). Port from them. They are throwaway code, so nothing is copied in without its test.

**Checked on 2026-12-24 in a copy of the repo:** `new URL("./generated/city.model", import.meta.url)` is published by Next as `/_next/static/media/city.<hash>.model`, is precached by `sw.js`, loads under the production security policy, and a dynamic `import()` of Three.js keeps the first load at 186 kB against 185 kB.

## Global Constraints

- `three` is pinned to exactly `0.187.0`, in `city/` only. `@types/three` and `esbuild` are dev dependencies. No React Three Fiber, no WebGPU.
- JavaScript loaded before the map shows grows by no more than 5 KB (Brotli) over `main`. Three.js is never in the first load.
- Three.js, scene code and model together stay under 220 KB compressed.
- The camera angle is fixed. `lib/camera.ts` stays the only camera.
- Colours come from the tokens in `globals.css`. Light colours are the one exception, and they live only in `scene/light.ts`.
- The model is the same bytes on every build from the same source. It is git-ignored.
- With WebGL 2 off, the city works exactly as today.
- The TCG does not change.
- One commit per task, conventional style, ending with the task number, such as `feat(city): record the art in 3D (Task 1)`. Work on a branch and open a pull request. Nothing merges without Huy.

## Review Focus

1. **The graphics context is lost** (a phone switches apps): the SVG map comes back with its art, and nothing goes blank. → Task 7.
2. **The model is slow, missing or damaged:** the SVG map stays usable throughout, with no error on screen. → Task 5.
3. **A tap on a tall roof** after the SVG art is gone still opens that building, not the one behind it. → Task 7.
4. **A deep link opened cold** (`/b/dns/`): the camera flight and the 3D swap overlap, and the canvas and the card stay together. → Task 6.
5. **Reduced motion:** cars and sails stand still, there is no fade, and picking a building still moves the view. → Task 7.

## Files

| File | Holds |
| --- | --- |
| `city/src/art/record.ts` | The switchable recorder the kit calls |
| `city/scripts/model/paint.ts` | Works out each shape's colour and lines from `globals.css` |
| `city/scripts/model/lift.ts` | Turns drawn shapes into triangles |
| `city/scripts/model/export.tsx` | Renders the city and writes the model |
| `city/scripts/build-model.mjs` | Bundles and runs the exporter (`pnpm model`) |
| `city/src/scene/modelFormat.ts` | `encodeModel` / `decodeModel` |
| `city/src/scene/loadModel.ts` | Fetches and unzips the model |
| `city/src/scene/pose.ts` | 2D camera to 3D camera, flight easing |
| `city/src/scene/light.ts` | Day, dusk and night |
| `city/src/scene/quality.ts` | Pixel density steps |
| `city/src/scene/CityScene.ts` | The only file that imports `three` |
| `city/src/components/useCityScene.ts` | Loading, status and fallback |
| `city/src/components/SceneCanvas.tsx` | The canvas under the map |

`CityScene.ts` and the exporter's entry are left out of the unit coverage count, since jsdom has no WebGL. The browser suite covers them.

---

## Before Task 1

- [ ] **Huy:** run the draft's Pan test on a phone (https://claude.ai/artifact/159oa3JtyVKREwcH5mtLx6). Below 30fps, stop and rethink before building.

---

## Part 1: the model

### Task 1: Record the art in 3D

**Files:**
- Create: `city/src/art/record.ts`, `city/src/art/record.test.ts`
- Modify: `city/src/art/kit.ts`, `city/src/lib/iso.ts` (`toScreen`), `city/src/lib/outskirts.ts` (`lift`), `city/src/art/town/Outskirts.tsx` and `Wildlife.tsx` (their `round`)

**Interfaces:**
- Produces:
  ```ts
  type Solid =
    | { kind: "box" | "gable" | "hip"; u: number; v: number; z: number; w: number; d: number; h: number; rise?: number; axis?: "u" | "v" }
    | { kind: "cone" | "disc" | "ball" | "dome"; u: number; v: number; z: number; r: number; top?: number; h?: number; rise?: number };
  interface Recording { pointAt(x: number, y: number): Point3 | null; solids: Solid[]; roundFor(d: string): Solid | null; openingFor(d: string): FacePlace | null }
  startRecording(): Recording; stopRecording(): void;
  ```
  All positions are in world tiles, so `u` is a world column and `v` a world row.

- [ ] **Step 1: Write the failing tests.** (a) With no recording, `project`, `box(...)` and `toScreen` return exactly today's values. (b) While recording, `pointAt` on a `project`ed point returns its `u, v, z` within 1e-6, also after the point has been printed into a path and parsed back. (c) Two points that share a screen position, `{u:0,v:0,z:0}` and `{u:1,v:1,z:1}`, come back as two different points. (d) `roundFor(cylinder(...).body)` is a `cone` with `r === top`. (e) `openingFor(opening(...))` returns the place it was given.
- [ ] **Step 2:** Run `pnpm --dir city exec vitest run src/art/record.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement.** While recording, a point's x is rounded to 3 decimals and carries its id as `id * 1e-9`, and `pointAt` checks the position before trusting an id (draft: `rec.ts`). The kit calls the recorder directly, and it does nothing when off. The two `round` helpers return their input while recording, or they would strip the id.
- [ ] **Step 4:** Run the new tests and `pnpm --dir city test`. Expected: PASS, with no existing test changed.
- [ ] **Step 5:** Commit: `feat(city): record the art in 3D (Task 1)`.

### Task 2: The model format

**Files:**
- Create: `city/src/scene/modelFormat.ts`, `modelFormat.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Material = 0 | 1 | 2 | 3; // plain, water, lamp, window
  interface MeshData { positions: Float32Array; normals: Int8Array; colours: Uint8Array; materials: Uint8Array; parts: Uint8Array; index: Uint32Array }
  interface CityModel { city: MeshData; casters: MeshData; sails: MeshData; hub: Point3; cars: Record<Facing, MeshData[]>; robot: Record<Facing, MeshData>; lamps: TilePoint[]; partIds: string[] }
  encodeModel(model: CityModel): Uint8Array; decodeModel(bytes: Uint8Array): CityModel;
  class BadModelError extends Error {}
  ```
  `parts` is 0 for scenery and `i + 1` for the building `partIds[i]`.

- [ ] **Step 1: Write the failing tests.** (a) A round trip keeps triangle order and colours, positions within 1/512 of a tile, and normals within 2/127. (b) A mesh spanning columns -60 to 60 survives; a delta past 16 bits must wrap back. (c) Encoding twice gives equal bytes. (d) A cut-off file, an empty one, or one with a wrong version throws `BadModelError`.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3: Implement** the draft's packing (`enc.cjs`, and `unpack` in `city3d.ts`): shared vertices, byte planes of zigzag deltas, a colour palette, and variable-length indices, behind a header with a magic number and version 1.
- [ ] **Step 4:** Run them. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(city): pack the city model (Task 2)`.

### Task 3: Export the model at build time

**Files:**
- Create: `city/scripts/model/paint.ts`, `lift.ts`, `export.tsx`, `paint.test.ts`, `lift.test.ts`, `export.test.ts`, `city/scripts/build-model.mjs`
- Modify: `city/package.json` (`"model": "node scripts/build-model.mjs"`, added to `dev` and `build` after `pnpm images`; `esbuild` as a dev dependency), `pnpm-lock.yaml`, `.gitignore` (`city/src/scene/generated/`)

**Interfaces:**
- Consumes: `startRecording` (Task 1), `encodeModel` and `CityModel` (Task 2).
- Produces: `exportCity(): CityModel`; `city/src/scene/generated/city.model`, gzipped.

- [ ] **Step 1: Write the failing tests.**
  - `paint`: `.art-face` resolves to its `--fill` token's colour without the face shading, because the sun does that now. `.shrub` and `.road-paving` get the colours `globals.css` gives them. A shape with no fill or stroke rule throws and names its class.
  - `lift`: a square on a wall lands on that wall's plane. A path with no recorded point that is drawn over a wall lands on the wall. A shape with neither stands upright on the ground. A cylinder becomes a round solid with outward normals.
  - `export`: every concept id is in `partIds` and has triangles. No position is NaN. Two exports encode to equal bytes. The gzipped model is under 105,000 bytes. All four facings of cars and robot have triangles.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3: Implement `paint.ts`:** `paintOf(element: Element): Paint`, parsing `globals.css` with `postcss` (already a dev dependency) and matching rules with jsdom's `matches`, ordered by specificity and then position. No browser: the deploy builds before it installs Chromium.
- [ ] **Step 4: Implement `lift.ts`,** ported from the draft's `walk`, `parse`, `revolve` and `cast`. Openings that sit above the floor become material 3, `*-water` fills 1, and `*-lamp` and `lamp-glow` fills 2.
- [ ] **Step 5: Implement `export.tsx` and `build-model.mjs`.** Start recording before importing any art, because the desert, parks and cars work out their shapes on import. Render `CityMap` with `renderToStaticMarkup` and read it with jsdom. The windmill's sails go to `sails`, not `city`. The welcome sign's words are drawn by the scene instead (Task 6).
- [ ] **Step 6:** Run the tests, then `pnpm --dir city model` twice, and compare the two files with `sha256sum`. Expected: PASS, and equal.
- [ ] **Step 7:** Commit: `feat(city): build the 3D model from the art (Task 3)`.

---

## Part 2: the scene, behind `?3d=1`

### Task 4: Camera, light and quality rules

**Files:**
- Create: `city/src/scene/pose.ts`, `light.ts`, `quality.ts`, and a test for each
- Modify: `city/package.json` (`three`, `@types/three`), `pnpm-lock.yaml`

**Interfaces:**
- Produces:
  ```ts
  const Z_SCALE = 0.8165; // height of one tile step, in tiles
  toWorld(p: Point3): [x: number, y: number, z: number]; // [u, z * Z_SCALE, v]
  poseFor(camera: Camera, viewport: Viewport): { target: [number, number, number]; halfWidth: number; halfHeight: number };
  flightAt(from: Camera, to: Camera, t: number): Camera; // t from 0 to 1 over --fly
  type TimeOfDay = "day" | "dusk" | "night";
  lightFor(time: TimeOfDay): { sun: Rgb; sky: Rgb; bounce: Rgb; night: number };
  nextDensity(density: number, averageFps: number): number;
  ```

- [ ] **Step 1: Write the failing tests.** (a) The spec's match test: with a Three.js `OrthographicCamera` set from `poseFor`, the city's four ground corners and a point 3 tiles high land within 1px of `toScreen` and the 2D camera, at zooms 0.35, 1 and 2.5, on 320×700 and 1280×800. (b) `flightAt` is `from` at 0, `to` at 1, and matches `cubic-bezier(0.22, 0.61, 0.36, 1)` at 0.5 within 0.005. (c) `nextDensity(2, 29)` is 1.5, `(1.5, 29)` is 1, `(1, 10)` is 1, `(2, 31)` is 2, and it never rises.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3: Implement.** Light values are the draft's `DAY`, `DUSK` and `NIGHT`. No file here imports `three`; only the test does.
- [ ] **Step 4:** Run them. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(city): match the 3D camera to the map (Task 4)`.

### Task 5: Load it without getting in the way

**Files:**
- Create: `city/src/scene/loadModel.ts`, `city/src/components/useCityScene.ts`, `SceneCanvas.tsx`, `city/src/scene/CityScene.ts` (static city, sand, sun, sky), tests for the first three, `city/scripts/first-load.test.ts`, `city/e2e/scene.spec.ts`
- Modify: `city/src/components/CityMap.tsx`, `CityShell.tsx`, `city/src/app/globals.css`, `city/vitest.config.ts`, `city/playwright.config.ts`

**Interfaces:**
- Consumes: `decodeModel`, `poseFor`, `lightFor`.
- Produces:
  ```ts
  type SceneStatus = "off" | "loading" | "ready";
  useCityScene(options: { enabled: boolean; canvas: HTMLCanvasElement | null; mapShown: boolean }): { status: SceneStatus; scene: CityScene | null };
  interface CityScene { setCamera(camera: Camera, flying: boolean): void; setViewport(viewport: Viewport): void; setTime(time: TimeOfDay): void; setLifted(id: string | null): void; setRobot(at: TilePoint, facing: Facing): void; setMoving(moving: boolean): void; onLost(callback: () => void): void; dispose(): void }
  createScene(canvas: HTMLCanvasElement, model: CityModel): Promise<CityScene>;
  ```
  The map's root carries `data-scene={status}`, which CSS and the browser suite read.

- [ ] **Step 1: Write the failing unit tests** with a mocked `createScene`. Nothing is imported until `mapShown` is true and the browser is idle (`requestIdleCallback`, or a 200ms timeout where Safari lacks it). It stays `off`, with no import, when `enabled` is false, `navigator.connection.saveData` is true, or `DecompressionStream` or WebGL 2 is missing. A 404, a `BadModelError` or a rejected `createScene` ends in `off` and logs one warning. Unmounting while loading disposes of the scene.
- [ ] **Step 2: Write `first-load.test.ts`:** in the built `out/index.html`, no script tag's file contains `WebGLRenderer`. Skip it with a clear message when `out/` is missing.
- [ ] **Step 3:** Run them. Expected: FAIL.
- [ ] **Step 4: Implement.** `loadModel` fetches `new URL("./generated/city.model", import.meta.url)` and unzips it with `DecompressionStream("gzip")`. `CityScene` draws one merged mesh, compiles with `compileAsync`, and draws its first frame before it resolves. Shadows are drawn once: 2048 pixels when the shorter screen side is under 700, else 4096. `enabled` comes from `?3d=1`.
- [ ] **Step 5: Browser tests.** Add a Playwright project `chromium-3d` (desktop, launch arguments `--use-angle=swiftshader --enable-unsafe-swiftshader`). The two existing projects launch with `--disable-3d-apis`, so they prove the city without WebGL. In `scene.spec.ts`: `/?3d=1` reaches `data-scene="ready"` and the canvas is not one flat colour; with the model request aborted it reaches `off` and a building still opens; `/` never requests a `.model` file.
- [ ] **Step 6:** Run the unit suite, `pnpm --dir city build`, then `pnpm --dir city test:e2e`. Expected: PASS.
- [ ] **Step 7:** Commit: `feat(city): load the 3D city after the map (Task 5)`.

### Task 6: The finished look

**Files:**
- Modify: `city/src/scene/CityScene.ts`, `city/src/components/SceneCanvas.tsx`, `city/e2e/scene.spec.ts`

- [ ] **Step 1: Write the failing browser tests.** (a) Open `/b/dns/?3d=1` cold. At rest, the canvas's `data-camera` equals the map's own transform. (b) Every 50ms during a flight to another building, they differ by no more than 4px.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3: Implement from the draft:** soft shade at wall feet from the height picture, water, thin edge lines added in idle time after the first frame, and the welcome sign's words as a small canvas texture. A flight uses `flightAt` with the `--fly` duration.
- [ ] **Step 4:** Run the browser tests. Take screenshots at 1280×800 and 390×844 at zooms 0.5, 1.3 and 2.5, and compare them with the draft and with today's map. Fix any building with a missing or floating part, in `lift.ts` or its art, and check the desert animals.
- [ ] **Step 5:** Commit: `feat(city): shade the 3D city (Task 6)`.

### Task 7: Hand the map over

**Files:**
- Modify: `city/src/components/CityMap.tsx`, `BuildingShell.tsx`, `useTraffic.ts`, `useWalker.ts`, `CityShell.tsx`, `city/src/app/globals.css`, `city/src/scene/CityScene.ts`
- Create: `city/src/lib/hitArea.ts`, `hitArea.test.ts`
- Test: `CityMap.test.tsx`, `e2e/scene.spec.ts`

**Interfaces:**
- Produces: `hitArea(building: WorldBuilding): Poly`, the outline of the building's plot raised to its roof. `useWalker` gains `onMove?: (at: TilePoint, facing: Facing) => void`, called on every frame it moves.

- [ ] **Step 1: Write the failing unit tests.** `hitArea` contains the plot's four corners and a point just under the roof, and never reaches the next building's plot below it. With `scene="ready"`, `CityMap` has no `.building-art`, roads, desert or cars. It still has every building button, ring and label, and the robot's group, unseen but measurable. Back at `off`, the art returns and the buttons are the same DOM nodes.
- [ ] **Step 2: Write the failing browser tests.** A tap near the roof of the tallest building opens that building. After `WEBGL_lose_context`, `data-scene` is `off` and the art is back. Under reduced motion, two pictures a second apart are equal.
- [ ] **Step 3:** Run them. Expected: FAIL.
- [ ] **Step 4: Implement.** The canvas fades in over 400ms and the SVG drops its art after that, or at once under reduced motion. The scene drives the cars with `carAt` and `highwayStance`, and `useTraffic` stops. The sails turn about the viewing axis through `hub`, once every 9 seconds. A hovered, focused or open building lifts by the same 4px as today, through the `parts` attribute. Scene drawing stops when the tab is hidden, and under reduced motion it draws only on a change. Pixel density follows `nextDensity` over two-second averages.
- [ ] **Step 5:** Run the whole browser suite in all three projects, with `chromium-3d` opening every page with `?3d=1` through `openCity`. Expected: PASS, including the accessibility suite.
- [ ] **Step 6:** Commit: `feat(city): let the 3D city take over the drawing (Task 7)`.

### Task 8: Day, dusk and night

**Files:**
- Create: `city/src/components/useTimeOfDay.ts`, `useTimeOfDay.test.ts`
- Modify: `city/src/components/CityMap.tsx`, `CityMap.test.tsx`, `city/src/scene/CityScene.ts`, `city/e2e/scene.spec.ts`

- [ ] **Step 1: Write the failing tests.** The first visit is `day`. The button goes day, dusk, night, day. Its name is `Time of day: Day` (then `Dusk`, `Night`). The choice is kept under `devops-city-time`, a stored value that is not one of the three reads as `day`, and storage that throws does not break the button. The button is absent unless the scene is ready, and its target is 44px. In the browser, night is darker on average than day.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3: Implement,** with lamp pools, lamp halos, lit windows and headlights from the draft. A change fades over 600ms, or is instant under reduced motion.
- [ ] **Step 4:** Run the unit and browser suites. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(city): add dusk and night (Task 8)`.

### Task 9: Size limits, and the first pull request

**Files:**
- Create: `city/scripts/size.test.ts`
- Modify: `CLAUDE.md` (DevOps City commands and a bullet on the scene), `docs/architecture.md`, `docs/superpowers/plans/2026-12-24-devops-city-threejs.md` (tick the tasks)

- [ ] **Step 1: Write the test** against `out/`: first-load JavaScript, Brotli, is at most 5,000 bytes over the figure measured on `main` and written in the test. The chunk holding `WebGLRenderer`, the other scene chunks and the model add up to under 220,000 bytes. Skip when `out/` is missing.
- [ ] **Step 2:** Run the full gate: `format:check`, `lint`, `typecheck`, `test:coverage`, `build`, `test:e2e`, then `test` once more, so the tests that read `out/` run. Expected: PASS.
- [ ] **Step 3:** Commit: `docs(city): describe the 3D city (Task 9)`. Open the pull request. It changes nothing for visitors, because the 3D needs `?3d=1`.
- [ ] **Step 4 (Huy):** Merge it, then open `https://city.nghuy.link/?3d=1` on a phone and pan around.

---

## Part 3: turn it on

### Task 10: 3D for everyone

Starts only when Huy says the real city runs well on their phone. The bar is 30fps.

**Files:**
- Modify: `city/src/components/CityShell.tsx`, `city/e2e/scene.spec.ts`, `city/e2e/perf.spec.ts`, `CLAUDE.md`

- [ ] **Step 1: Write the failing tests.** `/` reaches `data-scene="ready"` in `chromium-3d`. `/?3d=0` never requests the model.
- [ ] **Step 2:** Make 3D the default and keep `?3d=0` as the way out. `perf.spec.ts` keeps measuring the SVG map, since the runner has no graphics chip and cannot judge the 3D.
- [ ] **Step 3:** Run the full gate. Expected: PASS.
- [ ] **Step 4:** Commit: `feat(city): show the 3D city to everyone (Task 10)`. Open the second pull request.
