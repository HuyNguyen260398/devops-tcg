# Opening Day Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Cloud City's six checked quarters their own 24 buildings, then open the city to every visitor.

**Architecture:** The 24 buildings are plain solids described once in `scripts/model/quarters.ts`; the 3D model and the flat pictures are both made from them at build time. Opening means that every page fetches the small chunk that leads to Cloud City (`town-aws-gate`) once the browser is idle, and the code that told trial visitors apart goes.

**Tech Stack:** Next.js 14 static export, React 18, Three.js, Vitest, Playwright. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-29-aws-city-opening-day-design.md`

**Draft to start from:** `/mnt/project-files/aws-city/opening-day/quarters-draft.ts` has all 24 buildings with their coordinates and colours, and the pictures beside it show them. It is untyped and untested: its shapes are the reference, its code is not.

## Global Constraints

- First load at most 228,000 bytes (Brotli), unchanged. 3D of the first city at most 249,600 bytes, unchanged.
- Cloud City's model at most 94,000 bytes (was 90,000).
- Panning on the slowed-down phone stays at 30 frames a second or better, with the skyline for all.
- Code of the second city takes what it needs of the first load from `towns/lent.ts`, and never imports it.
- The central park, the 14 small parks, the streets, every service's plot and the other 17 quarters' buildings stay as they are.
- Landmarks: IAM, EC2, S3, RDS, VPC, EKS. A service closed to new customers is grey.
- Old links with `?aws=1` keep working. New addresses never contain it.
- `/aws/` and the pages of quarters in `CHECKED` may be listed by search engines. All other service pages keep `noindex`.
- Two pull requests: Tasks 1 to 5, then Tasks 6 to 8. One commit per task, conventional style. Huy merges, because merging deploys.

## Review Focus

1. **The way there does not load on a plain visit:** DevOps City works, with no button and no message. → Task 6.
2. **Somebody presses "Go to Cloud City" offline without ever having been there:** the city says it could not load, and they stay in DevOps City. → Task 7.
3. **Somebody taps, pans or has keyboard focus on a building while the way there arrives:** nothing jumps, and focus stays. → Task 6.
4. **An `/aws/` address on a slow phone, where the 3D comes seconds after the city:** the flat pictures go when the 3D stands, and focus stays. → Task 1.
5. **A new service is added to one of the six quarters:** a test names it as having no building type, instead of it getting the wrong one. → Task 2.

## Files

| File                              | Holds                                                          |
| --------------------------------- | -------------------------------------------------------------- |
| `city/src/towns/aws/kinds.ts`     | Which of its quarter's four buildings each of the 89 stands in |
| `city/scripts/model/quarters.ts`  | The 24 buildings as solids                                     |
| `city/scripts/model/solids.ts`    | The kit, with roofs, domes and panes added                     |
| `city/scripts/model/aws.ts`       | Stamps own buildings where there are some, borrowed elsewhere  |
| `city/src/components/useTowns.ts` | Fetches the way there for everybody                            |
| `city/src/lib/addresses.ts`       | Addresses without `aws=1`                                      |

---

## Pull request 1: the buildings, still behind `?aws=1`

### Task 1: Mend the pictures left over the 3D

`addTown` adds the second city's outlines to a map React has already rendered, so nothing renders again.

**Files:** Modify `city/src/towns/aws/Travel.tsx`. Test: `Travel.test.tsx`, `city/e2e/towns.spec.ts`.

- [ ] **Step 1: Failing unit tests**, in `describe("with the 3D city")`:

```ts
it("takes its pictures away once the 3D stands, whatever came first", async () => {
  const mine = scene();
  world.added.mockImplementation(async () => {
    aws.buildings.forEach(({ id }) =>
      (mine.outlines as Map<string, string>).set(id, "M0 0Z"),
    );
    return true;
  });
  await open("/aws/s3/");
  await settle(1000);
  const s3 = within(map()).getByRole("button", { name: "S3" });
  s3.focus();
  world.state = { status: "ready", scene: mine };
  fireEvent.click(button("Zoom in"));
  s3.focus();
  await settle(2000);
  expect(
    map().querySelectorAll('[data-building^="aws/"] .building-art'),
  ).toHaveLength(0);
  expect(s3).toHaveFocus();
});
```

- [ ] **Step 2: Run it.** `pnpm --dir city exec vitest run src/towns/aws/Travel.test.tsx -t "takes its pictures away"`. Expected: FAIL, 282 found.
- [ ] **Step 3: Implement.** When a load ends with a scene the city was not standing in before, `setPlace({ ...found, drawing: { ...found.drawing } })`: a new drawing renders the map's buildings again, now with outlines. `town` keeps its identity, and `loaded.current` keeps `found`. `enter` moves focus to the map only when the city in front changes.
- [ ] **Step 4: Run** the whole file. Expected: PASS.
- [ ] **Step 5: Browser test.** In "opens it, and the way on is the same as in the first city", right after `arrive`, when `inDepth()`: `await expect(page.locator('[data-building^="aws/"] .building-art')).toHaveCount(0, { timeout: 60_000 })`. Run it in `chromium-3d` after a build, once without Step 3 (FAIL) and once with it (PASS).
- [ ] **Step 6: Commit** `fix: take Cloud City's pictures away once its 3D stands (Task 1)`.

### Task 2: Which building each service stands in

**Files:** Create `city/src/towns/aws/kinds.ts`, `kinds.test.ts`. Modify `layout.ts`. Test: `layout.test.ts`.

**Produces:**

```ts
// 0 is the landmark.
export type Kind = 0 | 1 | 2 | 3;
// The six quarters with buildings of their own, by id.
export const OWN: Readonly<
  Record<
    string,
    readonly [
      readonly string[],
      readonly string[],
      readonly string[],
      readonly string[],
    ]
  >
>;
// Undefined where the quarter borrows its buildings.
export const kindOf: (quarterId: string, serviceId: string) => Kind | undefined;
```

`OWN` lists service ids without `aws/`, by kind:

| Quarter                          | 0   | 1                                                                                                                                                    | 2                                                                                                                                                                                        | 3                                                                                                                |
| -------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| security-identity-and-compliance | iam | artifact certificate-manager cloudhsm crypto-tools kms macie payment-cryptography private-certificate-authority secrets-manager security-lake signer | cloud-directory cognito directory-service firewall-manager iam-identity-center network-firewall network-security-manager resource-access-manager shield sign-in verified-permissions waf | audit-manager aws-continuum detective guardduty inspector security-agent security-hub security-incident-response |
| compute                          | ec2 | batch ec2-auto-scaling ec2-image-builder elastic-beanstalk lightsail amazon-linux                                                                    | app-runner lambda research-and-engineering-studio sam serverless-application-repository                                                                                                  | local-zones outposts parallel-computing-service parallelcluster wavelength                                       |
| storage                          | s3  | ebs efs fsx                                                                                                                                          | aws-backup amazon-glacier                                                                                                                                                                | elastic-disaster-recovery snowball-edge storage-gateway                                                          |
| databases                        | rds | aurora aurora-dsql oracle-database-aws timestream                                                                                                    | documentdb dynamodb keyspaces neptune                                                                                                                                                    | elasticache memorydb                                                                                             |
| networking-and-content-delivery  | vpc | api-gateway application-recovery-controller cloud-map elb rtb-fabric vpc-lattice                                                                     | cloudfront global-accelerator route-53                                                                                                                                                   | direct-connect interconnect verified-access vpn                                                                  |
| containers                       | eks | app2container ecr                                                                                                                                    | ecs                                                                                                                                                                                      | fargate rosa                                                                                                     |

- [ ] **Step 1: Failing tests.** In `kinds.test.ts`:

```ts
it("covers the checked quarters, each service once", () => {
  expect(new Set(Object.keys(OWN))).toEqual(CHECKED);
  QUARTERS.filter(({ id }) => id in OWN).forEach(({ id, services }) =>
    expect(OWN[id].flat().sort(), id).toEqual(
      services.map((s) => s.id.slice(4)).sort(),
    ),
  );
});
it("has one landmark a quarter, and uses every kind", () => {
  expect(Object.values(OWN).map(([first]) => first)).toEqual([
    ["iam"],
    ["ec2"],
    ["s3"],
    ["rds"],
    ["vpc"],
    ["eks"],
  ]);
  Object.values(OWN)
    .flat()
    .forEach((ids) => expect(ids.length).toBeGreaterThan(0));
});
it("leaves the borrowing quarters alone", () =>
  expect(kindOf("analytics", "aws/athena")).toBeUndefined());
```

In `layout.test.ts`: every plot of an own quarter has `shape === firstShape + kind`, which shows as `plots.find(p => p.id === "aws/ec2").shape` being the lowest in Compute; and the shapes of the other 17 quarters equal a snapshot taken on `main` before the change (`toMatchInlineSnapshot`, one string of numbers).

- [ ] **Step 2: Run.** `pnpm --dir city exec vitest run src/towns/aws/kinds.test.ts src/towns/aws/layout.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `layout.ts` the shape is `firstShape[quarter] + (kindOf(…) ?? today's rule)`. `kinds.ts` must not import `cards.ts`.
- [ ] **Step 4: Run.** Expected: PASS, with "use all 82 shapes, each in one quarter only" untouched.
- [ ] **Step 5: Commit** `feat: say which building each checked service stands in (Task 2)`.

### Task 3: Roofs, domes and lit windows in the kit

**Files:** Modify `city/scripts/model/solids.ts`. Test: create `solids.test.ts`.

**Produces**, on what `solids()` returns; every face is wound so that it faces outwards:

```ts
gable(block: Block, along: "u" | "v", roof: string, wall: string): void; // h is the ridge's height over z
vault(block: Block, along: "u" | "v", roof: string, wall: string, wallMaterial?: Material): void; // half a barrel, 6 steps
dome(at: { u: number; v: number }, r: number, z: number, hex: string, sides?: number): void;
post(at: { u: number; v: number }, r: number, z: number, h: number, hex: string, sides?: number): void; // round, with a lid
slope(block: Block, hex: string): void; // falls from z + h at v to z at v + d
pane(wall: "south" | "east", at: Spot, w: number, h: number, hex: string, material?: Material): void; // 0.008 off the wall
```

- [ ] **Step 1: Failing tests**, one for each: all normals are unit length to 2%; every triangle's winding agrees with its normal (the cross product `pictureOf` uses, dotted with the normal, is positive); the mesh's bounds are the block's. For `pane`, the material is kept.
- [ ] **Step 2: Run.** `pnpm --dir city exec vitest run scripts/model/solids.test.ts`. Expected: FAIL, not a function.
- [ ] **Step 3: Implement**, from the draft's `kit()`.
- [ ] **Step 4: Run.** Expected: PASS, and `aws.test.ts` still passes.
- [ ] **Step 5: Commit** `feat: add roofs, domes and panes to the solids kit (Task 3)`.

### Task 4: The 24 buildings

**Files:** Create `city/scripts/model/quarters.ts`, `quarters.test.ts`.

**Consumes:** `solids()` with Task 3's additions; `OWN` for the quarters' ids. **Produces:** `export const quarterMeshes: () => Readonly<Record<string, readonly [MeshData, MeshData, MeshData, MeshData]>>`, by quarter id and kind, each on a 2×2 plot from its top corner, standing on paving at z 0.06.

- [ ] **Step 1: Failing tests:**

```ts
it("has four for each own quarter", () => {
  const all = quarterMeshes();
  expect(Object.keys(all).sort()).toEqual(Object.keys(OWN).sort());
  Object.values(all).forEach((four) => expect(four).toHaveLength(4));
});
it.each(named)("%s stays on its plot, under the height limit", (_, mesh) => {
  // u and v from 0 to 2, z from 0.06 to 2.6
});
it.each(named)("%s is light enough", (_, { index }) =>
  expect(index.length / 3).toBeLessThan(700),
);
it.each(named)(
  "%s has no roof so pale that daylight burns it out",
  (_, mesh) => {
    // no corner whose normal points up (z > 100 of 127) has all three channels over 232
  },
);
it("lights a window in every building with a wall to put one in", () => {
  // WINDOW is used in all but: vault, cold store, bridge, quay crane, container yard, gantry crane
});
```

Write the bodies the comments describe.

- [ ] **Step 2: Run.** `pnpm --dir city exec vitest run scripts/model/quarters.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** One function a building, grouped by quarter, colours named at the top as in `centralPark.ts`. Pieces go in back to front, because the flat picture paints them in that order. Tone down the bus terminal's roof (`#f0eaf6`), the turbine blades and the cold store's top until the paleness test passes.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: build the six quarters' 24 buildings (Task 4)`.

### Task 5: Stand them in the city, and the first pull request

**Files:** Modify `city/scripts/model/aws.ts`, `city/scripts/size.test.ts`, `CLAUDE.md`, `docs/architecture.md`. Test: `aws.test.ts`.

- [ ] **Step 1: Failing tests** in `aws.test.ts`: the triangles of the part for `aws/ec2` number exactly those of `quarterMeshes().compute[0]`, and its colours are the mesh's own, untinted; a closed service of an own quarter has no corner whose channels differ by more than 40; a service of a borrowing quarter has the colours it had. Both 90,000 limits become 94,000, with the date and the measured size in `size.test.ts`'s comment.
- [ ] **Step 2: Run.** `pnpm --dir city exec vitest run scripts/model/aws.test.ts`. Expected: FAIL on the first two.
- [ ] **Step 3: Implement.** One `lookOf(plot)` returns `{ mesh, casters, tint? }` and serves both `stampAws` and `awsPictures`. Own buildings cast their own mesh. A closed one is faded, not darkened: each channel is `0.9 * (0.8 * grey + 0.2 * own)`, where `grey` is the corner's mean.
- [ ] **Step 4: Run** the file. Expected: PASS.
- [ ] **Step 5: Look.** Build. Screenshots at density 2 of all six quarters by day and by night at `/aws/<landmark>/`, and at the same places with `?3d=0`. Mend what is hidden, burnt out or out of order, in `quarters.ts`.
- [ ] **Step 6: All checks:** `format:check`, `lint`, `typecheck`, `test`, `build`, `size.test.ts`, `test:e2e:flat`, `test:e2e:3d`.
- [ ] **Step 7: Docs.** In `CLAUDE.md`, "Two cities, one map": where the 24 come from, `kinds.ts`, and that the other quarters borrow theirs. Commit `feat: stand the six quarters' own buildings in Cloud City (Task 5)`, one fresh review of the branch, mend, push, open the pull request. Huy looks at `https://city.nghuy.link/?aws=1` on the phone after merging it.

---

## Pull request 2: the opening

### Task 6: Everybody gets the way there

**Files:** Modify `useTowns.ts`, `useCityScene.ts` (export `whenIdle`), `CityShell.tsx`, `Arrival.tsx`, `lib/addresses.ts`, `towns/aws/Across.tsx`. Test: `Travel.test.tsx`, `addresses.test.ts`, `Arrival.test.tsx`, `CityShell.test.tsx`.

**Produces:** `writeAddress(address: Address, search: string): string`. `useTowns()` no longer returns `trial`.

- [ ] **Step 1: Failing tests.**
  - `addresses.test.ts`: `writeAddress(home, "?aws=1")` is `/`; `writeAddress(dns, "?aws=1&fps=1&3d=0&utm=x")` is `/b/dns/?fps=1&3d=0`; `writeAddress(s3, "")` is `/aws/s3/`.
  - `Travel.test.tsx`: "without ?aws=1" becomes "a plain visit": `open("/")`, then `settle(200)`, shows "Go to Cloud City", the skyline and 99 buildings; `/b/aws-lambda/` shows "In Cloud City". A focused DevOps building keeps focus and the camera's transform is unchanged when the way there arrives. Expected addresses lose `?aws=1`; one test still opens `/?aws=1` and travels.
  - `Arrival.test.tsx`: the link is `/`. A new test in the same file, where the gate never loads: `open("/")` shows no status text and no "Go to" button.
- [ ] **Step 2: Run** the four files. Expected: FAIL.
- [ ] **Step 3: Implement.** On an `/aws/` address the import starts at once; on any other, inside `whenIdle`. A failure sets `lost`, which only the cover reads.
- [ ] **Step 4: Run** the unit suite. Expected: PASS. A test elsewhere that counted buttons or list entries for a visitor without the second city is changed to what everybody now sees, never loosened.
- [ ] **Step 5: Commit** `feat: open Cloud City to every visitor (Task 6)`.

### Task 7: Offline and search engines

**Files:** Modify `scripts/build-sw.mjs`, `app/aws/page.tsx`, `app/aws/[id]/page.tsx`. Test: `build-sw.test.ts`, create `src/app/aws/pages.test.ts`, `e2e/towns.spec.ts`.

- [ ] **Step 1: Failing tests.** `build-sw.test.ts`: the gate chunk is in `urls`; the other eleven files are not. `pages.test.ts`: `generateMetadata({ params: { id: "s3" } }).robots` is undefined and `metadata.robots` of `/aws/` too; for `sqs` it is `{ index: false }`; 89 services in all may be listed.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** `ON_THE_WAY`'s first pattern becomes `/^\/_next\/static\/chunks\/town-aws(?!-gate\.)[^/]*\.js$/`. The page asks `CHECKED.has(quarter.id)`.
- [ ] **Step 4: Browser tests** in `towns.spec.ts`:
  - "asks for nothing of the second city without ?aws=1" becomes "asks only for the way there on a plain visit": of the second city, exactly one file, `town-aws-gate`.
  - New: with `town-aws-gate` blocked (and `serviceWorkers: "block"`), `/` shows DevOps City, no "Go to" button and an empty status.
  - New: a first visit, then offline, then "Go to Cloud City": "Cloud City could not load…" and DevOps City's 99 buildings.
  - `openCity(page, "/?aws=1")` becomes `openCity(page)`, but for one test that keeps an old link working. Addresses lose `?aws=1`.
- [ ] **Step 5: Run** both files and `towns.spec.ts` in `chromium` and `chromium-3d`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: keep the way to Cloud City offline, and list its checked pages (Task 7)`.

### Task 8: Limits, docs and the second pull request

**Files:** Modify `CLAUDE.md`, `docs/architecture.md`, `e2e/perf.spec.ts`.

- [ ] **Step 1:** In `perf.spec.ts`, wait for the "Go to Cloud City" button before each DevOps City pan, so the skyline is in what is measured.
- [ ] **Step 2: All checks** as in Task 5, Step 6. The first load is measured before and after, and both go in the pull request. If it is over 228,000 bytes, move code into the gate; do not raise the limit.
- [ ] **Step 3: Docs.** Replace what `CLAUDE.md` and `docs/architecture.md` say of the trial: "With `?aws=1`", "Nobody pays for it without asking", "nothing outside the trial links to", the offline rule and `noindex`. State the rule for step 5: adding a quarter to `CHECKED` lists its pages, and needs its row in `OWN`.
- [ ] **Step 4: Commit** `docs: Cloud City is open (Task 8)`, one fresh review of the branch, mend, push, open the pull request. Its text says that merging is opening day, and that reverting it closes the city again.
