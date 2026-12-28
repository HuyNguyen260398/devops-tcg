# Two Cities on One Map Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show a second city of 282 plain buildings beside DevOps City at `https://city.nghuy.link/?aws=1`, with no change for anyone else.

**Architecture:** Code that reads one city's global constants learns to take a `Town`, with DevOps City as the first one and its existing exports kept. The new city is a second `Town` behind dynamic imports. Its model is stamped at build time from DevOps City's finished model, unpacked in a web worker, and added to the running scene.

**Tech Stack:** Next.js 14 static export, React 18, Three.js 0.187.0, esbuild (build script), Vitest, Playwright. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-28-aws-city-two-cities-design.md`

**Working draft:** `/mnt/project-files/aws-city/speed-proof/` holds what Huy approved on screen: `newCity.ts` (layout, central park, stamping), `patch.py` (the scene changes) and `build.sh` (the order of the quarters). Port the named functions, typed, formatted and tested. The rest is throwaway.

## Global Constraints

- Without `?aws=1`: the first load grows by at most 1,000 bytes (Brotli) over `main` at the start of the work, the 3D limit stays at 249,600 bytes, and the map's markup is the same as before.
- `aws.model` is at most 90,000 bytes. The drawn new city is at most 2,500 elements and pans at 30 fps on the four times slower CPU.
- Every tile is in world coordinates. The new city's ground is `{ col: 72, row: -8, cols: 68, rows: 44 }`. The highway is rows 10 and 11.
- Building ids are unique across the map: DevOps ids stay as they are, and a service's is `aws/<slug>`.
- The code calls the city `aws`. The name on screen comes from one constant, `AWS_NAME` in `city/src/towns/aws/place.ts`. It is `"Cloud City"` until Huy chooses.
- Only `CityScene.ts` imports `three`, and only `scene/light.ts` holds light colours.
- No AWS logos or icons. Service names are plain text.
- Existing tests keep their expectations. The only edits allowed to them are the ones this plan names: model fixtures for the new format (Task 5) and telling the two cities' files apart in `size.test.ts` (Task 14).
- One commit per task, conventional style, ending with the task number, such as `feat(city): lay out the new city (Task 7)`. Tasks 1 to 6 are the first pull request, Tasks 7 to 15 the second. Nothing merges without Huy, because merging deploys.

## Review Focus

1. **The connection drops on the way there:** the blocks stay, a message says so, and pressing the travel button again retries. → Task 12.
2. **The visitor turns back before the new city has loaded:** it finishes quietly and does not pull the camera, the robot or the focus over. → Task 12.
3. **Keyboard focus is on a building when the city in front changes:** its button leaves the page, so focus moves to the map and is not lost. → Task 12.
4. **The phone takes the graphics away while in the new city:** the drawn new city appears, with the same building open. → Task 12.
5. **A service is picked while the address is still `/b/dns/`:** the address becomes `/`, and Back reopens DNS. → Task 13.

## Files

| File                                                         | Holds                                                          |
| ------------------------------------------------------------ | -------------------------------------------------------------- |
| `city/src/towns/town.ts`                                     | The `Town`, `TownBuilding` and `TownDrawing` types             |
| `city/src/towns/devops.ts`                                   | DevOps City as a `Town`, from the existing data                |
| `city/src/towns/aws/place.ts`                                | Its ground, name and tile constants                            |
| `city/src/towns/aws/services.ts`                             | The 23 quarters and their 282 services                         |
| `city/src/towns/aws/layout.ts`                               | Plots, parks, lamps, roads and the central park's plan         |
| `city/src/towns/aws/ground.ts`                               | Paving, lawns and road marks as flat rectangles                |
| `city/src/towns/aws/gate.ts`                                 | What loads with `?aws=1`: skyline, front city, and `loadAws()` |
| `city/src/towns/aws/town.ts`, `drawing.tsx`                  | The city itself, loaded on the way there                       |
| `city/src/towns/aws/ServiceCard.tsx`, `ServiceDirectory.tsx` | The small card and the list                                    |
| `city/src/scene/unpack.worker.ts`                            | Fetches and unpacks a model off the main thread                |
| `city/scripts/model/aws.ts`, `picture.ts`                    | Stamp the new model, and draw a mesh as an SVG picture         |
| `city/src/components/useTowns.ts`                            | Which city is in front, loading, and travel                    |

---

# First pull request: make room

Before Task 1, build `main` and keep three things outside the repo for Task 6: the Brotli total of the first scripts (`scripts/first-load.ts`), the size of `city.model`, and `renderToStaticMarkup(<CityMap …/>)` with the controls `scripts/model/export.tsx` uses.

### Task 1: A city's roads as a value

**Files:** Create `city/src/towns/town.ts`. Modify `city/src/lib/roads.ts`, `city/src/components/useWalker.ts`. Test `city/src/lib/roads.test.ts` (new), `useWalker.test.tsx`.

**Interfaces (produces):**

```ts
// lib/roads.ts
export interface RoadPlan {
  readonly ground: TileRect;
  readonly avenues: readonly TileRect[];
  readonly square: TileRect; // lanes stop at its edge
  readonly plaza: readonly TilePoint[]; // the tiles of it that can be walked on
  readonly colBands: readonly Band[]; // world tiles
  readonly rowBands: readonly Band[];
}
export interface Plot {
  readonly id: string;
  readonly tile: TilePoint;
  readonly footprint: Footprint;
  readonly facing?: "left" | "right";
}
export interface RoadNetwork {
  readonly roads: ReadonlyMap<string, RoadTile>;
  readonly doors: ReadonlyMap<string, TilePoint>;
  isRoad(tile: TilePoint): boolean;
  neighbours(tile: TilePoint): TilePoint[];
  route(from: TilePoint, to: TilePoint): TilePoint[] | null;
  buildingsAtDoor(tile: TilePoint): string[];
}
export const roadNetwork: (
  plan: RoadPlan,
  plots: readonly Plot[],
) => RoadNetwork;
export const DEVOPS_ROADS: RoadNetwork;
// useWalker: WalkerOptions gains `roads?: RoadNetwork` (default DEVOPS_ROADS);
// Walker gains `moveTo: (tile: TilePoint) => void`
```

`ROADS`, `DOORS`, `isRoad`, `neighbours`, `route` and `buildingsAtDoor` stay exported, taken from `DEVOPS_ROADS`.

- [ ] **Step 1: Write the failing tests.** In `roads.test.ts`, a 12 by 10 plan at `{ col: 100, row: -20 }` with a two-tile ring, one column band at 105 (width 2) and a 2x2 plot at `{ col: 103, row: -17 }`:

```ts
expect(net.isRoad({ col: 100, row: -20 })).toBe(true);
expect(net.isRoad({ col: 103, row: -17 })).toBe(false);
expect(net.roads.get("105,-15")?.kind).toBe("street");
expect(net.route({ col: 100, row: -20 }, net.doors.get("a")!)).not.toBeNull();
```

A second plan whose `square` covers a band but whose `plaza` lists one tile: only that tile of the square is road, with kind `square`. In `useWalker.test.tsx`: `moveTo` during a walk ends the walk, puts the robot on the tile with `walking` false, and does not call `onArrive`; after a rerender with another `roads`, `walkTo` uses the new one.

- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/lib/roads.test.ts src/components/useWalker.test.tsx`. Expected: FAIL, `roadNetwork` is not exported.
- [ ] **Step 3: Implement.** Move the current bodies inside `roadNetwork`. DevOps City's plaza is every tile of `TOWN_SQUARE`.
- [ ] **Step 4: Run** the same command and `src/data/roads.test.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `refactor(city): make the road network a value (Task 1)`.

### Task 2: The map and the shell take a `Town`

**Files:** Create `city/src/towns/devops.ts`, `devops.test.ts`. Modify `town.ts`, `lib/world.ts`, `components/BuildingShell.tsx`, `CityMap.tsx`, `CityShell.tsx`, `useOffScreen.ts`, `lib/onScreen.ts`.

**Interfaces**

- Consumes: `RoadNetwork` (Task 1).
- Produces:

```ts
// towns/town.ts
export type TownId = "devops" | "aws";
export interface TownBuilding {
  readonly id: string;
  readonly title: string;
  readonly group: {
    readonly id: string;
    readonly title: string;
    readonly colour: string;
  };
  readonly tile: TilePoint;
  readonly footprint: Footprint;
  readonly ground: readonly [
    ScreenPoint,
    ScreenPoint,
    ScreenPoint,
    ScreenPoint,
  ];
  readonly centre: ScreenPoint;
  readonly depth: number;
  readonly top: number; // roof height above the plot, in world pixels
}
export interface Town {
  readonly id: TownId;
  readonly name: string;
  readonly ground: TileRect;
  readonly bounds: Bounds;
  readonly spawn: TilePoint;
  readonly roads: RoadNetwork;
  readonly buildings: readonly TownBuilding[]; // painter's order
  byId(id: string): TownBuilding | undefined;
  on(tile: TilePoint): TownBuilding | undefined;
  slotFor(tile: TilePoint, size?: Footprint): number;
  around(id: string): {
    readonly previous: TownBuilding;
    readonly next: TownBuilding;
  };
}
export interface Standing {
  readonly slot: number;
  readonly depth: number;
  readonly node: JSX.Element;
}
export interface ShellProps {
  readonly building: TownBuilding;
  readonly selected: boolean;
  readonly onSelect: (id: string) => void;
  readonly outline?: string;
}
export interface TownDrawing {
  readonly Ground: ComponentType;
  readonly Shell: ComponentType<ShellProps>;
  readonly props: ReadonlyMap<number, readonly Standing[]>;
}
// lib/world.ts
export const slotAmong: (
  buildings: readonly Pick<TownBuilding, "tile" | "footprint">[],
) => Town["slotFor"];
// towns/devops.ts
export const devops: Town;
export const devopsDrawing: TownDrawing;
// BuildingShell.tsx
export function BuildingButton(
  props: ShellProps & {
    readonly door?: TilePoint;
    readonly children?: ReactNode;
  },
): JSX.Element;
// labelAnchor, groundBottom, BuildingLabel and drawnBounds take a TownBuilding
```

`WorldBuilding` extends `TownBuilding`. `CityMap` gains `town` and `drawing`, both defaulting to DevOps City. `CityShell` reads doors, titles, tours and spawn from the town in front, held in state and always `devops` in this pull request. The map's label is `` `${town.name} map` ``.

- [ ] **Step 1: Write the failing test** `devops.test.ts`: `devops.buildings` has 99 entries in `worldBuildings` order; `devops.bounds` equals `WORLD_BOUNDS`; `devops.spawn` equals `SPAWN`; for every building `around(id).next` is the next one in `placementsIn`; `devops.on` agrees with `buildingOn` over every tile of the ground.
- [ ] **Step 2: Run it.** Expected: FAIL, no such module.
- [ ] **Step 3: Implement.** `Standings` reads `town.buildings`, `town.slotFor`, `drawing.props` and `drawing.Shell`; `PROPS_AT` moves into `devopsDrawing`. Keep every `memo`, or a pan renders the map again.
- [ ] **Step 4: Run** `pnpm --dir city test`. Expected: PASS, with no existing test edited.
- [ ] **Step 5: Commit** `refactor(city): draw the map from a Town (Task 2)`.

### Task 3: A camera that reaches further than the city it fits

**Files:** Modify `components/useCamera.ts`, `useCamera.test.tsx`, `components/SceneCanvas.tsx`, `app/globals.css`.

**Interfaces (produces):** `useCamera(bounds, onGrab?, reach: Bounds = bounds)`. `bounds` is what it opens on and what `fitAll` shows. `reach` limits panning and zooming out. `CameraControls` gains `travelTo: (bounds: Bounds) => void` and `travelling: boolean`.

- [ ] **Step 1: Write the failing tests:** with a `reach` twice as wide, zooming out stops at `minZoomFor(reach, viewport)` and a point outside `bounds` can be panned to the middle; `fitAll` still gives `fit(bounds, viewport)`; `travelTo(b)` gives `opening(b, viewport)` with `flying` and `travelling` true, and a pointer down ends both; without `reach`, the camera is as before.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/components/useCamera.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** `.city-world[data-travelling]` sets `--fly: 1600ms`, and 0ms under reduced motion. `SceneCanvas` keeps drawing for 1,750ms while travelling, 600ms otherwise.
- [ ] **Step 4: Run** the file again. Expected: PASS.
- [ ] **Step 5: Commit** `feat(city): let the camera reach past the city (Task 3)`.

### Task 4: A highway that slows for every city

**Files:** Modify `lib/highway.ts`, `highway.test.ts`, `components/useTraffic.ts`.

**Interfaces (produces):** `DEVOPS_SPAN: Stretch`; `speedAt(col, towns = [DEVOPS_SPAN])`; `startHighway(towns: readonly Stretch[] = [DEVOPS_SPAN]): Highway`, with `towns` kept on the state and used by `stepHighway`; `useTraffic(moving, towns?)`. The trip, the start places and the hold zones do not change, since the new city has no cars of its own yet.

- [ ] **Step 1: Write the failing tests:** `speedAt(100, [DEVOPS_SPAN, { from: 72, to: 140 }])` is `CAR_SPEED`, and so is every column from 68 to 144; the default `speedAt(100)` is `DESERT_SPEED`. Run the existing twenty-minute drive for both lists: `closest` stays above 0, no car stops in a zone, every car finishes a trip.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/lib/highway.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement**: the distance out of town is the smallest over `towns`.
- [ ] **Step 4: Run** again. Expected: PASS.
- [ ] **Step 5: Commit** `feat(city): slow the highway for each city it meets (Task 4)`.

### Task 5: Models with more than 255 buildings

**Files:** Modify `scene/modelFormat.ts`, `arrays.ts`, `outlines.ts`, `scripts/model/lift.ts` and their tests.

**Interfaces (produces):** `MeshData.parts: Uint16Array`; `CityModel.firstPart: number` (1 for DevOps City); part = `firstPart` + place in `partIds`; `export const IN_THE_WAY = 65535`; `outlinesOf(mesh, count, firstPart = 1)`; `EMPTY_MESH: MeshData`; format `VERSION = 3`.

- [ ] **Step 1: Write the failing tests:** a model with parts 0, 300 and 65535, `firstPart` 1000, no cars and `EMPTY_MESH` for sails and robot comes back from `decodeModel(encodeModel(m))` unchanged; a version 2 file throws `BadModelError`; `outlinesOf` with `firstPart` 1000 fills the first path from part 1000 and ignores 65535.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/scene scripts/model`. Expected: FAIL.
- [ ] **Step 3: Implement.** Store the parts' low bytes as one plane and the high bytes as another, so the zeros zip away.
- [ ] **Step 4: Run** again, then `pnpm --dir city model`. Expected: PASS, and `city.model` within 300 bytes of its size before.
- [ ] **Step 5: Commit** `feat(city): number buildings past 255 in the model (Task 5)`.

### Task 6: A scene built from cities

**Files:** Modify `scene/shaders.ts`, `scene/CityScene.ts`.

**Interfaces, inside `CityScene.ts`:**

```ts
interface SceneTown {
  readonly area: Area;
  readonly ground: TileRect;
  readonly meshes: readonly Object3D[];
  readonly shade: WebGLRenderTarget;
  edges: LineSegments | null;
}
const raiseTown: (
  solid: BufferGeometry,
  casters: BufferGeometry,
  ground: TileRect,
) => SceneTown;
const shineOn: (ground: TileRect) => void; // aims the sun and its shadow, and draws the shadows once
```

- [ ] **Step 1: Make the area a uniform.** The shade, height and paint shaders take `uniform vec4 area` (x, z, width, depth) in place of numbers written into their text. Three.js tells programs apart by the text of `onBeforeCompile`, so two paints with different numbers in the text would share the first one's. A uniform avoids that, and the second city then compiles nothing new. Each town's paint has its own `shade` and `area`, and shares `lamps`, `time`, `liftedParts` and `liftedBy`.
- [ ] **Step 2: Split `build`** into `raiseTown` and `shineOn`, called once for DevOps City. `shineOn` keeps the half sizes 29 and 26 and the distance 40 for a 44-wide city, and multiplies all three by `max(1, cols / 44)`, with `far` at 160.
- [ ] **Step 3: Run** `pnpm --dir city build` and `pnpm --dir city exec playwright test --project=chromium-3d`. Expected: PASS.
- [ ] **Step 4: Compare with `main`.** Same map markup, byte for byte. First load at most 1,000 bytes more. Scene and model under 249,600. A picture of the 3D city at 1024x640, day and night, looks the same as before when the two are put side by side.
- [ ] **Step 5: Run the whole gate once:** format, lint, typecheck, `test:coverage`, `size.test.ts`, `test:e2e`. Then commit `refactor(city): build the scene from cities (Task 6)` and open the first pull request, with the four comparisons in it.

---

# Second pull request: the new city behind `?aws=1`

Start it once the first has merged and deployed.

### Task 7: Services and layout

**Files:** Create `towns/aws/place.ts`, `services.ts`, `layout.ts`, `ground.ts`, `layout.test.ts`.

**Interfaces (produces):**

```ts
// place.ts
export const AWS_NAME = "Cloud City";
export const AWS_GROUND: TileRect = { col: 72, row: -8, cols: 68, rows: 44 };
export const CENTRAL_PARK: TileRect = { col: 98, row: 12, cols: 16, rows: 4 };
export const AWS_SPAWN: TilePoint = { col: 106, row: 15 };
// services.ts
export interface Service {
  readonly id: string;
  readonly name: string;
  readonly closed: boolean;
}
export interface Quarter {
  readonly id: string;
  readonly title: string;
  readonly colour: string;
  readonly services: readonly Service[];
}
export const QUARTERS: readonly Quarter[];
// layout.ts
export interface ServicePlot extends Plot {
  readonly quarter: number;
  readonly shape: number;
}
export const plots: readonly ServicePlot[];
export const parks: readonly TilePoint[];
export const lamps: readonly TilePoint[];
export const parkTrees: readonly {
  readonly at: TilePoint;
  readonly species: TreeSpecies;
}[];
export const roadPlan: RoadPlan;
// ground.ts
export interface Slab {
  readonly col: number;
  readonly row: number;
  readonly cols: number;
  readonly rows: number;
  readonly z: number;
  readonly colour: string;
}
export const slabs: readonly Slab[];
```

- [ ] **Step 1: Write the failing tests** (the new city's content contract):

```ts
expect(QUARTERS).toHaveLength(23);
expect(QUARTERS.flatMap((q) => q.services)).toHaveLength(282);
expect(new Set(plots.map((p) => p.id)).size).toBe(282);
expect(parks).toHaveLength(14);
expect(Math.max(...plots.map((p) => p.shape))).toBe(81);
expect(parkTrees).toHaveLength(40);
```

Also: no two plots or parks share a tile and none is on a road; every door is reachable from `AWS_SPAWN`; rows 10 and 11 are road from column 72 to 139; each quarter's plots follow one another in walking order; walkable tiles in `CENTRAL_PARK` are exactly `(105,12) (106,12) (105,15) (106,15)`; every id matches `/^aws\/[a-z0-9-]+$/`; 21 services are `closed`.

- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/towns/aws`. Expected: FAIL.
- [ ] **Step 3: Implement** by porting `plan` and the park's plan from `newCity.ts`. Services come from `/mnt/project-files/aws-city/source/aws-services.md`, quarters in the order in `build.sh`, colours from `HUES`. The slug is the name without its bracketed part, lower case, with hyphens.
- [ ] **Step 4: Run** again. Expected: PASS.
- [ ] **Step 5: Commit** `feat(city): lay out the new city (Task 7)`.

### Task 8: Clear the desert for it

**Files:** Modify `lib/outskirts.ts`, `art/town/Outskirts.tsx`, `scripts/model/export.tsx`, and their tests.

**Interfaces (produces):** `inTheWayOf(ground: TileRect): { landforms: ReadonlySet<Landform>; scrub: ReadonlySet<Scrub>; poles: ReadonlySet<TilePoint> }`; `DesertBehind` and `DesertInFront` gain `without?: TileRect`; `DesertInFront` also gains `part?: "before" | "after"`, split by whether a thing stands in front of `without`; triangles of what is in the way carry part `IN_THE_WAY` in `city.model`.

- [ ] **Step 1: Write the failing tests:** for `AWS_GROUND`, the sets hold 7 landforms, 33 scrub (counted over `SCRUB_CLEAR`) and 6 poles; `LANDFORMS`, `SCRUB` and `POLES` themselves are unchanged; no habitat is within 3 tiles of `AWS_GROUND`; without `without` the desert's markup is the same as before; in the exported model every corner of part `IN_THE_WAY` is within 12 tiles of `AWS_GROUND`, and there is at least one.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/lib/outskirts.test.ts src/art/town/Outskirts.test.tsx scripts/model/export.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** with the rules in `inTheWay`: a landform with an outline point within 3 tiles, a bush or pole within 1 tile, and a bush on a landform that goes. Skip any triangle more than 50 tiles long, which is the highway.
- [ ] **Step 4: Run** again. Expected: PASS.
- [ ] **Step 5: Commit** `feat(city): mark what stands where the new city goes (Task 8)`.

### Task 9: The new city's model and pictures

**Files:** Create `scripts/model/aws.ts`, `picture.ts`, `aws.test.ts`, `picture.test.ts`. Modify `scripts/build-model.mjs`, `.gitignore`.

**Interfaces**

- Consumes: Task 5's format, Task 7's layout, `exportCity`'s result.
- Produces: `stampAws(devops: CityModel): CityModel` with `firstPart` 1000 and `partIds` in painter's order; `pictureOf(mesh: MeshData): { svg: string; box: Bounds }`. The build writes `src/scene/generated/aws.model` and `public/towns/aws/{shape-<n>,shape-<n>-closed,park-<n>,tree-<species>,lamp,central-back,central-fountain,central-front}.svg`, plus `boxes.json` with each picture's box. All are git-ignored.

- [ ] **Step 1: Write the failing tests.** `stampAws`: 282 parts, each with more than 20 triangles; every corner of a building lies within 0.6 tiles of its plot; no broken numbers; the fountain has `WATER` corners inside `CENTRAL_PARK`; zipped size at most 90,000 bytes; two runs give the same bytes. `pictureOf`: a unit cube gives three visible faces in back-to-front order, the top lightest; the result holds no `<script`, `href` or `style`.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run scripts/model/aws.test.ts scripts/model/picture.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `stampAws` from `pick`, `merge`, `standIns`, `quads` and `centralPark`. The 82 shapes are DevOps City's first 82 buildings, tinted with their quarter's colour, and grey (`[.68, .66, .64]`) when closed. `pictureOf` walks the triangles in the model's own order, which is back to front, joins neighbours of one colour into a path with a 0.5 stroke of the same colour, and shades by the way each faces: top 1, down the rows 0.9, down the columns 0.78.
- [ ] **Step 4: Run** again, then `pnpm --dir city model`. Expected: PASS. Write the sizes of `aws.model` and of all the pictures, zipped, into the pull request.
- [ ] **Step 5: Commit** `feat(city): stamp the new city's model and pictures (Task 9)`.

### Task 10: The new city as a `Town`, drawn without 3D

**Files:** Create `towns/aws/gate.ts`, `town.ts`, `drawing.tsx`, `drawing.test.tsx`, `gate.test.ts`.

**Interfaces (produces):**

```ts
// gate.ts: the chunk "town-aws-gate"
export interface Block {
  readonly tile: TilePoint;
  readonly footprint: Footprint;
  readonly height: number;
  readonly colour: string;
}
export const awsBlocks: readonly Block[];
export const devopsBlocks: readonly Block[];
export const awsBounds: Bounds;
export function Skyline(props: {
  readonly blocks: readonly Block[];
}): JSX.Element; // three paths: tops, left walls, right walls
export const frontOf: (middle: TilePoint, now: TownId) => TownId;
export const loadAws: () => Promise<{ town: Town; drawing: TownDrawing }>; // the chunk "town-aws"
```

Name the chunks with `webpackChunkName`. `size.test.ts` counts only chunks with numeric names, so these two stay out of DevOps City's limit.

- [ ] **Step 1: Write the failing tests.** `frontOf` measures to the edge of each ground and changes only when the other city is nearer by more than 4 tiles: `frontOf({ col: 57, row: 11 }, "devops")` is `"devops"`, `{ col: 61, row: 11 }` gives `"aws"`, and `frontOf({ col: 57, row: 11 }, "aws")` is `"aws"`. `Skyline` renders 3 elements. A `CityMap` given the new town and drawing has 282 named buttons, at most 2,500 elements, one `<image>` a building, and the robot at `AWS_SPAWN` comes after the fountain's picture.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/towns/aws`. Expected: FAIL.
- [ ] **Step 3: Implement.** `Shell` wraps `BuildingButton` round one picture. The ground is one path a colour from `slabs`. Parks, lamps, the four park trees' species and the central park's three pictures are props. A shape's `top` is `artFor(...)` of the DevOps building it is stamped from.
- [ ] **Step 4: Run** again. Expected: PASS.
- [ ] **Step 5: Commit** `feat(city): draw the new city with pictures (Task 10)`.

### Task 11: The new city in 3D

**Files:** Create `scene/unpack.worker.ts`, `scene/unpack.ts`, `unpack.test.ts`. Modify `scene/CityScene.ts`, `components/SceneCanvas.tsx`.

**Interfaces (produces):**

```ts
// scene/unpack.ts, in the chunk "town-aws"
export interface Unpacked { readonly city: SceneArrays; readonly casters: SceneArrays; readonly edges: Uint32Array; readonly outlines: ReadonlyMap<string, string>; readonly lamps: readonly TilePoint[]; readonly partIds: readonly string[]; readonly firstPart: number }
export const unpackAws: () => Promise<Unpacked>;
// CityScene gains
showSkyline(blocks: readonly Block[], town: TownId): void;
makeRoomFor(ground: TileRect): void; // drops the IN_THE_WAY triangles, slows the highway, moves the eye back
addTown(town: Pick<Town, "id" | "ground" | "buildings">, parts: Unpacked): Promise<void>;
setFront(town: TownId): void;
```

- [ ] **Step 1: Write the failing test** `unpack.test.ts` for the function the worker calls, `unpack(bytes, ground)`: 282 outlines, none empty; edge indices all inside the mesh; every buffer it hands over is listed for transfer. `unpackAws` rejects when the worker reports an error or never starts.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement the worker.** It fetches, unzips, decodes, stands up the arrays, and finds outlines and edges, then transfers the buffers. The site's policy allows it, since `default-src 'self'` covers workers. Everything `unpackAws` imports stays free of `three`.
- [ ] **Step 4: Implement the scene's side.** `addTown` spends one frame on each of: the ground and buildings, the shade picture, the lamps, the edges. It then fades the blocks out over 400ms, or at once under reduced motion. `setFront` calls `shineOn`, and both cities stay drawn. `makeRoomFor` puts the eye 400 away with `far` at 1000. Raising and ringing buildings covers both cities' ids. `clearAway` frees all of it.
- [ ] **Step 5: Run** the unit test, `pnpm --dir city build` and `scripts/size.test.ts`. Expected: PASS, with scene and `city.model` still under 249,600. If the scene is over, move the new functions' bodies into the `town-aws` chunk and hand them the scene's `three` objects. Do not raise the limit.
- [ ] **Step 6: Commit** `feat(city): add a second city to the running scene (Task 11)`.

### Task 12: Travel

**Files:** Create `components/useTowns.ts`, `useTowns.test.tsx`. Modify `CityShell.tsx`, `CityMap.tsx`, `CityShell.test.tsx`.

**Interfaces (produces):**

```ts
export type AwsStatus = "off" | "far" | "coming" | "here" | "failed";
export interface Towns {
  readonly front: Town;
  readonly drawing: TownDrawing;
  readonly aws: AwsStatus;
  readonly gate: typeof import("@/towns/aws/gate") | null;
  readonly travel: (to: TownId) => void;
  readonly openAws: () => Promise<Town | null>; // loads it without moving the camera
}
export function useTowns(options: {
  readonly enabled: boolean;
  readonly controls: CameraControls;
  readonly openTown: TownId | null;
}): Towns;
```

- [ ] **Step 1: Write the failing tests** with `loadAws` and the scene replaced by stand-ins:
  - Without `?aws=1`, no gate is imported, there is no travel button, and the map holds 99 buttons.
  - With it, the button reads `Go to Cloud City`. Pressing it calls `travelTo(awsBounds)` and loads. Once loaded, the map holds 282 buttons and no DevOps one, the robot is on `AWS_SPAWN`, the live region says `Arrived in Cloud City.`, and the button reads `Go to DevOps City`.
  - Panning past the middle of the desert loads it without the button.
  - **Failed load:** the status text is `Cloud City could not load. Check your connection and try again.`, the skyline stays, and a second press loads again.
  - **Turned back:** press, then `Go to DevOps City`, then let the load finish. The camera, robot and focus have not moved.
  - **Focus:** with a DevOps building focused, travelling moves focus to the map.
  - **Graphics lost:** with a service open and `onLost` called, `.building-art` pictures are on the page and the card is still open.
  - An open card holds its own city in front.
  - **Speed readout:** with `?aws=1&fps=1` a corner shows the frames in the last second and the longest pause since the page settled; without `fps=1` it is not there.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/components/useTowns.test.tsx src/components/CityShell.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** Read `aws=1` once on arrival, beside `wantsDepth`. The status is `here` once the town has loaded and, where the 3D runs, `addTown` has finished. The speed readout is `SpeedReadout` in the `town-aws-gate` chunk. The button is a `map-button` above `Walk mode`, 44px. While the drawn map is up, the city that is not in front is its `Skyline`.
- [ ] **Step 4: Run** again, then the whole unit suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(city): travel between the two cities (Task 12)`.

### Task 13: Card and search for services

**Files:** Create `towns/aws/ServiceCard.tsx`, `ServiceDirectory.tsx` and tests. Modify `CityShell.tsx`, `Directory.tsx`, `lib/directory.ts`.

**Interfaces (produces):** `ServiceCard({ building, previous, next, onClose, onPrevious, onNext })`; `searchServices(query: string): readonly { quarter: Quarter; services: readonly Service[] }[]`, ranked with the existing `matchRank`; `Directory` gains `switcher?: ReactNode` and `ServiceDirectory` takes the same `selectedId`, `onChoose` and `autoFocusSearch` as `Directory`.

- [ ] **Step 1: Write the failing tests.** The card shows the service's name as its heading, focused on opening, and its quarter, with Previous, Next and Close, and no `Read more`. Next on a quarter's last service goes to its first. Escape closes it and focuses the building. With `?aws=1` the list has two buttons, `DevOps City` and `Cloud City`, with `aria-pressed`; the second lists `282 buildings`, loading them first, and typing `s3` then Enter opens S3 and brings its city to the front. Picking a service at `/b/dns/` makes the address `/`; Back opens DNS again in DevOps City. The tab's title is `S3 · Cloud City`.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/towns/aws src/components/CityShell.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** The card goes in the existing `BuildingPopover`, always as a peek.
- [ ] **Step 4: Run** again. Expected: PASS.
- [ ] **Step 5: Commit** `feat(city): name each service and find it by search (Task 13)`.

### Task 14: Offline, limits and browser tests

**Files:** Modify `scripts/build-sw.mjs`, `sw-template.js`, `size.test.ts` and their tests, `e2e/perf.spec.ts`. Create `e2e/towns.spec.ts`.

- [ ] **Step 1: Write the failing unit tests.** `collectPrecache` leaves out `/_next/static/chunks/town-aws*.js`, `/_next/static/media/aws.*.model` and `/towns/aws/*`, but a change in any of them still changes the version. The worker keeps `/towns/` files once fetched. `size.test.ts` finds one `city.*.model` for the existing limit and one `aws.*.model` of at most 90,000 bytes, and no first-page script holds the text `Certificate Manager`.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run scripts`. Expected: FAIL. Implement, build, and run again. Expected: PASS.
- [ ] **Step 3: Write `towns.spec.ts`.** At `/`, no request matches `town-aws`, `aws.*.model` or `/towns/`. At `/?aws=1`, the travel button brings the new city, a service opens, the robot walks to its door, and going back shows DNS; run on `chromium`, `mobile` and `chromium-3d`. An axe check passes in the new city. On `chromium`, a second visit to it works offline.
- [ ] **Step 4: Add the pan test** for the drawn new city to `perf.spec.ts`, on the same terms as the others: middle of three pans, at least 30 fps.
- [ ] **Step 5: Run** `pnpm --dir city exec playwright test e2e/towns.spec.ts`, then the `speed` project. Expected: PASS.
- [ ] **Step 6: Commit** `test(city): hold the second city to its limits (Task 14)`.

### Task 15: Notes, pictures and the pull request

**Files:** Modify `CLAUDE.md`, `docs/architecture.md`.

- [ ] **Step 1: Add a "Two cities" part to `CLAUDE.md`:** `Town`, world coordinates, ids, `?aws=1`, the chunks, `firstPart`, and the limits. In the desert bullet, say the hawks use `animateTransform`, which is what the code does.
- [ ] **Step 2: Take pictures** at `deviceScaleFactor: 2`: the new city, the central park, both cities at once, and a phone. Compare the park with `/mnt/project-files/aws-city/speed-proof/central-park.png`: four lawns, the tiered fountain and 40 trees.
- [ ] **Step 3: Run the whole gate once,** as in Task 6.
- [ ] **Step 4: Commit** `docs(city): describe the two cities (Task 15)` and open the second pull request with the pictures and the measured sizes.

## After it deploys: Huy's phone test

Huy opens `https://city.nghuy.link/?aws=1`, presses `Go to Cloud City`, pans, comes back, and zooms out to see both. It passes at 30 fps with no pause over 100 ms, travelling included. Adding `&fps=1` shows both numbers on the screen, so nobody judges them by eye.

If both cities in full are too slow, one more pull request makes `setFront` show the farther city as its blocks, which is what already ran at 60 fps.
