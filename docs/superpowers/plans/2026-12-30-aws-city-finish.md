# Finish Cloud City Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Cloud City's last 17 quarters their own 58 buildings and checked cards, and put cars on its streets.

**Architecture:** Nothing new in kind. Buildings are solids in `scripts/model/`, as step 4's are; cards are lines in `cards.json`; the cars are four more loops in `lib/traffic.ts`, shown only where Cloud City itself stands. A quarter goes live complete, by its row in `KINDS` and its id in `CHECKED`.

**Tech Stack:** Next.js 14 static export, React 18, Three.js, Vitest, Playwright. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-30-aws-city-finish-design.md`

**Trial to start from:** `/mnt/project-files/aws-city/step-5/spike.patch` has the sixteen cars. Its buildings are stand-ins and are not used.

## Global Constraints

- First load at most 228,000 bytes (Brotli), unchanged; it is 227,827 now. 3D of the first city at most 249,600, unchanged.
- Cloud City's model at most 104,000 bytes (was 94,000).
- The chunk `town-aws-gate` grows by at most 500 bytes over all three pull requests; it is 11,318 now.
- Panning on the slowed-down phone stays at 30 frames a second or better in both cities.
- Every service keeps its plot, its address and its quarter's colour. A service closed to new customers is grey.
- No building shows a brand or a logo.
- A quarter's buildings, checked cards and place in search engines go live in the same pull request.
- A card fact comes from an Amazon page that was read. What no page settles is left out, not guessed, and named in the pull request.
- Code of the second city takes what it needs of the first load from `towns/lent.ts`, and never imports it.
- Three pull requests: Tasks 1 to 6, 7 to 10, 11 to 15. One commit per task, conventional style, one fresh review per pull request. Huy merges, because merging deploys.

## Review Focus

1. **Somebody looks at the skyline from DevOps City, or Cloud City does not load:** no cars drive about in the sand between grey blocks. → Task 2.
2. **The journey fails while the camera is still gliding there, or after it has arrived:** it ends in DevOps City with the message still in sight, and a second press tries again. → Task 3.
3. **Somebody pans to Cloud City by hand and it does not load:** the map is not pulled out of their fingers. → Task 3.
4. **A building taller than step 4's:** its label, its card's tail and its tap area sit at its own roof. → Tasks 4, 7, 11, 12.
5. **A service that has ended since its card was written:** the card says so with the date, and a closed one is grey. → Tasks 5, 9, 13.

## Files

| File                                                     | Holds                                                            |
| -------------------------------------------------------- | ---------------------------------------------------------------- |
| `city/src/towns/aws/kinds.ts`                            | `KINDS`: a digit a service, by quarter, in walking order. `TOPS` |
| `city/src/towns/aws/kinds.test.ts`                       | The same by name, which is what a person reads and edits         |
| `city/scripts/model/quarters.ts`                         | Joins the quarters' buildings                                    |
| `city/scripts/model/quarters/kit.ts`                     | The plot kit and the shared colours, taken out of `quarters.ts`  |
| `city/scripts/model/quarters/{first,tools,data,rest}.ts` | Step 4's 24 buildings, then those of each pull request           |
| `city/src/lib/traffic.ts`                                | Four more loops, each with the town it belongs to                |
| `city/src/towns/aws/Travel.tsx`                          | The way home after a failed journey                              |
| `city/src/app/sitemap.ts`, `robots.ts`                   | What leads search engines to the pages                           |

## Which building each service stands in

By id without `aws/`; column 0 is the landmark. A script checked that these are all 193, each once.

| Quarter                    | 0                           | 1                                                                                                                                                                                                 | 2                                                                                                                                                                                                                                           | 3                                                                                                                                                                                                |
| -------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| management-and-governance  | cloudwatch                  | account-management aws-assurance cloudtrail config control-tower license-manager organizations resource-explorer resource-groups-and-tag-editor service-catalog service-quotas management-console | appconfig cloudformation console-mobile-application data-lifecycle-manager launch-wizard aws-ops-agent q-developer-in-chat-applications service-management-connector systems-manager systems-manager-incident-manager telco-network-builder | compute-optimizer aws-health managed-grafana managed-service-for-prometheus resilience-hub sustainability trusted-advisor user-notifications well-architected-tool well-architected-optimization |
| cloud-financial-management | billing-and-cost-management | flat-rate-plans savings-plans                                                                                                                                                                     | payments-manager                                                                                                                                                                                                                            | ops-agent-for-finops pricing-calculator                                                                                                                                                          |
| developer-tools            | codepipeline                | codeartifact codebuild codecommit codedeploy fault-injection-service microservice-extractor-for-net porting-assistant-for-net x-ray aws-emulator                                                  | cdk cloud9 codecatalyst coding-plugin-for-sap-abap infrastructure-composer kiro                                                                                                                                                             | agent-toolkit-for-aws cloud-control-api cloudshell cli corretto aws-mcp-server                                                                                                                   |
| application-integration    | sqs                         | eventbridge amazon-mq sns                                                                                                                                                                         | mwaa swf step-functions                                                                                                                                                                                                                     | appflow b2b-data-interchange                                                                                                                                                                     |
| analytics                  | lake-formation              | data-firehose data-pipeline kinesis managed-service-for-apache-flink msk                                                                                                                          | clean-rooms data-exchange datazone emr entity-resolution glue                                                                                                                                                                               | athena cloudsearch aws-context opensearch-service aws-quick redshift sagemaker                                                                                                                   |
| machine-learning-and-ai    | bedrock                     | aws-assistant bedrock-agentcore claude-platform-on-aws deep-learning-amis deep-learning-containers amazon-ergo aws-greenlight nova nova-act amazon-q sagemaker-ai                                 | comprehend kendra lex polly rekognition textract transcribe translate augmented-ai                                                                                                                                                          | codeguru comprehend-medical devops-guru forecast fraud-detector healthimaging healthlake healthomics healthscribe monitron personalize                                                           |
| front-end-web-and-mobile   | amplify                     | appsync                                                                                                                                                                                           | device-farm                                                                                                                                                                                                                                 | location-service                                                                                                                                                                                 |
| business-applications      | connect-customer            | chime-sdk connect-decisions connect-health connect-talent                                                                                                                                         | end-user-messaging-push end-user-messaging-sms end-user-messaging-social ses wickr workmail                                                                                                                                                 | app-monetization app-studio appfabric supply-chain                                                                                                                                               |
| end-user-computing         | workspaces                  | workspaces-applications workspaces-core                                                                                                                                                           | workspaces-secure-browser workspaces-thin-client                                                                                                                                                                                            | dcv                                                                                                                                                                                              |
| customer-enablement        | marketplace                 | re-post re-post-private support                                                                                                                                                                   | training-and-certification                                                                                                                                                                                                                  | incident-detection-and-response managed-services partner-central professional-services                                                                                                           |
| migration-and-transfer     | dms                         | elastic-vmware-service mainframe-modernization aws-transform transform-mgn                                                                                                                        | data-transfer-terminal datasync transfer-family                                                                                                                                                                                             | application-discovery-service migration-hub schema-conversion-tool                                                                                                                               |
| media-services             | elemental-medialive         | deadline-cloud elemental-inference ivs                                                                                                                                                            | elemental-mediaconvert elemental-mediapackage elemental-mediatailor                                                                                                                                                                         | cloud-digital-interface-sdk elemental-mediaconnect elemental-on-premises                                                                                                                         |
| game-tech                  | gamelift-servers            | gamelift-streams                                                                                                                                                                                  |                                                                                                                                                                                                                                             |                                                                                                                                                                                                  |
| internet-of-things         | iot-core                    | freertos iot-expresslink iot-wireless                                                                                                                                                             | iot-greengrass iot-sitewise iot-twinmaker                                                                                                                                                                                                   | iot-device-defender iot-device-management iot-fleetwise                                                                                                                                          |
| satellite                  | ground-station              |                                                                                                                                                                                                   |                                                                                                                                                                                                                                             |                                                                                                                                                                                                  |
| quantum-technologies       | braket                      |                                                                                                                                                                                                   |                                                                                                                                                                                                                                             |                                                                                                                                                                                                  |
| blockchain                 | managed-blockchain          | blockchain-templates                                                                                                                                                                              |                                                                                                                                                                                                                                             |                                                                                                                                                                                                  |

## What the buildings look like

Each on a plot of 2x2 tiles, at most 2.6 tiles high, 50 to 700 triangles, in its quarter's colour with step 4's shared colours. Only what tells it apart is fixed here; the rest is the builder's.

| Quarter                 | 0                                                  | 1                                                                 | 2                                                     | 3                                                       |
| ----------------------- | -------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------- |
| Management              | Round tower, dome with a slit, telescope           | Two-storey hall with a colonnade and file drawers on its end wall | Yard with a shed, a mixer and stacked beams           | Hut with louvres, wind vane, balloon on a line          |
| Cloud financial         | Stepped temple front, coin over the door           | Narrow house with a money box on the roof                         | Low hall with a row of counters under an awning       | Small house, big abacus in its front window             |
| Developer tools         | Long hall, belt running out with three boxes on it | Sheds with cog wheels on the gable                                | House with a slanted glass studio roof, drawing board | Timber shed, hammer and spanner on its side             |
| Application integration | Hall with pigeon holes, chutes and parcels         | Lattice mast with three dishes over a hut                         | Raised cabin over a track with two signals            | Two small houses joined by a covered bridge             |
| Analytics               | Curved dam, water behind it, one spillway          | Round pump house with three thick pipes                           | Two round settling tanks and a control hut            | Tower with a big dial on two sides                      |
| Machine learning        | Glass dome on a columned drum, low wings           | Fan-shaped hall with steps                                        | House with an eye window and a horn on its roof       | White block, rows of flasks behind glass                |
| Front-end               | Open pavilion, big lit screen                      | Hut with rows of plugs and looping cables                         | Glass box, five phones on stands                      | House with a pin on its roof and a folded map before it |
| Business applications   | Tall office tower with a lit top                   | Two storeys of desks behind glass, headset on the roof            | Hall with an envelope on its front, two carts         | Three shop fronts with striped awnings                  |
| End user computing      | Two towers joined by a bridge                      | Three terraces with desks under glass                             | Round kiosk with a screen on each side                | Booth with a projector and its beam on a wall           |
| Customer enablement     | Market hall, arched roof, stalls outside           | Pavilion with a big question mark                                 | School with a bell tower and a yard                   | Town house, two benches, brass plate                    |
| Migration               | Terminal with a wing roof, small tower, one plane  | House on a flatbed truck beside a ramp                            | Loading ramp with crates and a van                    | Hut, tripod, plans on a table                           |
| Media services          | Slim tower with a round deck and an antenna        | Hall with a clapper board and two lamps                           | Hall with film reels on its wall                      | Four dishes on a lawn                                   |
| Game tech               | Oval arena with floodlights                        | Arcade with a joystick on its roof                                |                                                       |                                                         |
| Internet of Things      | Hexagonal hub, mast with rings                     | Workshop with a chip on its roof                                  | Greenhouse with beds and pipes                        | Garage with three doors, two small carts                |
| Satellite               | One great dish on a turning base                   |                                                                   |                                                       |                                                         |
| Quantum                 | Glass cube, tiered golden cooler inside            |                                                                   |                                                       |                                                         |
| Blockchain              | Cubes linked by bars, stepped up                   | House with cube patterns laid out before it                       |                                                       |                                                         |

## How a building task goes

Tasks 4, 7, 11 and 12 follow these steps, each for its own quarters.

- [ ] **Step 1: Failing tests.** Add the quarters' rows to the named table in `kinds.test.ts`. In `quarters.test.ts` change the number of buildings, and give the "have windows" list its new exceptions, if any. The tests for plot, height, weight and pale roofs cover the new buildings by themselves.
- [ ] **Step 2: Run** `pnpm --dir city exec vitest run src/towns/aws/kinds.test.ts scripts/model`. Expected: FAIL, the quarters are missing.
- [ ] **Step 3: Build them** in the round's file, exported as `Record<quarterId, readonly MeshData[]>`. Pieces go in from back to front. Add the digits to `KINDS`, and to `TOPS` the heights the test prints.
- [ ] **Step 4: Run** again. Expected: PASS.
- [ ] **Step 5: Look** at every new building at `/aws/<id>/`, in 3D by day, by night, and with `?3d=0`: it is told apart from its three neighbours at a glance, nothing flickers, nothing floats, a closed one is still readable. Mend and look again.
- [ ] **Step 6: Commit.**

`kinds.test.ts` holds that the quarters in `KINDS` are those in `CHECKED`. Between a building task and its round's card task that one test fails; the card task ends it. No other test may be red at a commit.

## How a card task goes

Tasks 5, 9 and 13 follow these steps.

- [ ] **Step 1: Amazon's lists first:** the pages of closed, ending and ended services. Compare them with `closed` in `services.ts` and with `status` and `ends` in `cards.json`.
- [ ] **Step 2: Every card** against at least one Amazon page read now, its "What is" page where there is one: definition, each component, each step, keywords, name, link. A doubtful claim gets a second page. Only about 100 pages an hour can be read. Note card, page, and verdict in the ledger as you go.
- [ ] **Step 3: Failing test.** In `cards.test.ts` add the quarters to the list of checked ones and change the number of cards; correct the numbers of ending and preview services. Run it. Expected: FAIL.
- [ ] **Step 4: Correct** the wrong lines in `cards.json`, and nothing else. Add the quarters to `CHECKED`.
- [ ] **Step 5: Run** `pnpm --dir city exec vitest run src/towns/aws src/app`. Expected: PASS, `kinds.test.ts` too.
- [ ] **Step 6: Commit.** The pull request lists each correction and each claim no page settled.

---

## Pull request 1: tools, cars and the way home (71 cards, 16 buildings)

### Task 1: Room for all 23 quarters

**Files:** Modify `kinds.ts`, `layout.ts`, `scripts/model/quarters.ts`. Create `scripts/model/quarters/kit.ts`, `quarters/first.ts`. Test: `kinds.test.ts`, `layout.test.ts`, `quarters.test.ts`.

**Produces:**

```ts
// A digit a service, in walking order. 0 is the landmark.
export const KINDS: Readonly<Record<string, string>>;
// Undefined where the quarter borrows its buildings.
export const kindOf: (quarterId: string, place: number) => Kind | undefined;
```

- [ ] **Step 1: Failing test.** `kinds.test.ts` gets the table by name (`Record<string, readonly string[]>`, a string of ids a kind), step 4's six rows first, and expects each service's digit to be the row that names it, each quarter's string to be as long as its services, and exactly one `0` in each.
- [ ] **Step 2: Run it.** Expected: FAIL, `KINDS` is not exported.
- [ ] **Step 3: Implement.** `OWN` goes. Callers pass the service's index within its quarter. Split `quarters.ts` without changing a building: `aws.model` must come out byte for byte the same (compare its hash before and after).
- [ ] **Step 4: Run** the unit suite. Expected: PASS. Measure the gate chunk: smaller than 11,318 bytes.
- [ ] **Step 5: Commit** `refactor: name Cloud City's building types by digit (Task 1)`.

### Task 2: Cars in Cloud City

**Files:** Modify `lib/traffic.ts`, `CityMap.tsx`, `scene/CityScene.ts`. Test: `traffic.test.ts`, `highway.test.ts`, `CityMap.test.tsx`, `e2e/towns.spec.ts`.

**Produces:** `Loop` gains `readonly town: TownId`. Four pairs of loops, `inner` as `twoLane` takes it:

| Id       | left | top | right | bottom | inner lane            | outer lane       |
| -------- | ---- | --- | ----- | ------ | --------------------- | ---------------- |
| cloud-nw | 74   | -6  | 102   | 4      | bus, blue-car         | taxi, van        |
| cloud-ne | 110  | -6  | 138   | 4      | van, red-car          | teal-car, pickup |
| cloud-sw | 74   | 18  | 102   | 34     | bus, amber-car        | taxi, blue-car   |
| cloud-se | 110  | 18  | 138   | 34     | fire-engine, teal-car | red-car, van     |

- [ ] **Step 1: Failing tests.** `traffic.test.ts`: there are 26 cars; the existing tests for carriageway, touching and lamps take each loop's own town (Cloud City's roads from `roadNetwork(roadPlan, plots)`, its lamps from `layout.ts`); no Cloud City car's body ever reaches rows 10 to 12. `highway.test.ts`: `ZONES` is unchanged. `CityMap.test.tsx`: DevOps City in front draws 18 vehicles, Cloud City 34.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Flat: `Standings` leaves out a car whose loop's town is not in front. 3D: Cloud City's cars start hidden (`group.visible = false`) and show when `raiseTown` is called for a second city. Nothing else changes in `useTraffic`.
- [ ] **Step 4: Browser test:** on `/?3d=0`, no `[data-car^="cloud-"]`; after the journey, 16. Measure the first load. Over 228,000 bytes: the four loops move into `town-aws` and are added through `lent`, instead of raising the limit.
- [ ] **Step 5: Run** the unit suite, `towns.spec.ts` in all three projects, and `speed`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: put cars on Cloud City's streets (Task 2)`.

### Task 3: The way home after a failed journey

**Files:** Modify `towns/aws/Travel.tsx`. Test: `Travel.test.tsx`, `e2e/towns.spec.ts`.

- [ ] **Step 1: Failing tests** in "when the way there goes wrong":
  - The button is pressed and the city does not load: after `settle(4000)` the camera is where it was before the press, give or take the zoom of "whole city", the message is still there, and the button says "Go to Cloud City". Pressed again with the city answering, it arrives.
  - The answer fails before the glide is halfway: the same end.
  - Somebody pans there and it does not load: the camera stays, and the message shows.
  - The city is loaded and only its 3D fails: the traveller stays in Cloud City, as today.
- [ ] **Step 2: Run.** Expected: the first two FAIL.
- [ ] **Step 3: Implement.** A ref says that a press started this journey. A failure with no `place` and that ref set calls `travelTo(lent.devops.bounds)` and keeps the message until the next press or an opened building.
- [ ] **Step 4: Run** the file. Expected: PASS. In `towns.spec.ts` the offline test also expects DevOps City back in view.
- [ ] **Step 5: Commit** `fix: bring a traveller home when Cloud City does not load (Task 3)`.

### Task 4: Sixteen buildings, for Management, Cloud financial, Developer tools and Application integration

**Files:** Create `scripts/model/quarters/tools.ts`. Raise the model's limit in `scripts/size.test.ts` to 104,000 with a line that says why.

- [ ] The six steps above. 40 buildings in all. Commit `feat: give four more quarters their own buildings (Task 4)`.

### Task 5: Their 71 cards

- [ ] The six steps above. 10 quarters, 160 cards checked. Commit `fix: check 71 more cards against Amazon's pages (Task 5)`.

### Task 6: All checks, docs and the first pull request

- [ ] **Step 1: All checks:** unit suite, types, lint, format, build, size test; browser tests flat and 3D; then `speed` alone.
- [ ] **Step 2: Docs.** `CLAUDE.md` and `docs/architecture.md`: the new files, the cars and where they show, the limits, the number of quarters.
- [ ] **Step 3:** Commit, one fresh review of the branch, mend with a failing test first, push, open the pull request with the pictures, the corrections and the sizes.

---

## Pull request 2: data and business (70 cards, 16 buildings)

### Task 7: Sixteen buildings, for Analytics, Machine learning and AI, Front-end and Business applications

**Files:** Create `scripts/model/quarters/data.ts`.

- [ ] The six steps above. 56 buildings in all. Commit `feat: give Analytics, AI and two more quarters their own buildings (Task 7)`.

### Task 8: A sitemap

**Files:** Create `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/sitemap.test.ts`. Modify `scripts/build-sw.mjs`. Test: `build-sw.test.ts`.

- [ ] **Step 1: Failing tests.** The sitemap's addresses are exactly `/`, `/b/<id>/` for the 99 cards, `/aws/`, and every `/aws/<id>/` whose `generateMetadata` has no `robots`, all on `https://city.nghuy.link` and with a slash at the end. `robots.ts` allows everything and names the sitemap. `build-sw.test.ts`: neither file is precached.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** with Next's `MetadataRoute`. No dates: the export does not know when a card changed.
- [ ] **Step 4: Run**, then build and read `out/sitemap.xml` and `out/robots.txt`. Expected: PASS, both there.
- [ ] **Step 5: Commit** `feat: lead search engines to the city's pages (Task 8)`.

### Task 9: Their 70 cards

- [ ] The six steps above. 14 quarters, 230 cards checked. Commit `fix: check 70 more cards against Amazon's pages (Task 9)`.

### Task 10: All checks, docs and the second pull request

- [ ] As Task 6.

---

## Pull request 3: the last nine quarters (52 cards, 26 buildings)

### Task 11: Sixteen buildings, for End user computing, Customer enablement, Migration and Media services

**Files:** Create `scripts/model/quarters/rest.ts`.

- [ ] The six steps above. 72 buildings in all. Commit `feat: give four more quarters their own buildings (Task 11)`.

### Task 12: The last ten buildings, for Internet of Things, Game tech, Satellite, Quantum and Blockchain

- [ ] The six steps above. 82 buildings in all. Commit `feat: give the last quarters their own buildings (Task 12)`.

### Task 13: The last 52 cards

- [ ] The six steps above. 23 quarters, 282 cards checked. Commit `fix: check the last 52 cards against Amazon's pages (Task 13)`.

### Task 14: Clear up

**Files:** Modify `scripts/model/aws.ts`, `kinds.ts`, `layout.ts`, `cards.ts`, `ServiceCard.tsx`, `ServicePreview.tsx`, `app/aws/[id]/page.tsx`, `app/sitemap.ts`. Test: beside each.

- [ ] **Step 1: Failing tests.** `kindOf` never answers undefined, and every quarter has a row in `KINDS` and `TOPS`. No page and no card says "Not yet checked". No service page has `robots`. The sitemap has 383 addresses: 1 + 99 + 1 + 282.
- [ ] **Step 2: Run.** Expected: what is already true passes; the types and exports that must go make the rest FAIL.
- [ ] **Step 3: Remove** the borrowed buildings and their tint, the old rule for dealing shapes, `topOf`'s way to DevOps City's heights, `CHECKED` and its line on the card. Trees, small parks and lamps still come from DevOps City. `aws.model` is no larger than before.
- [ ] **Step 4: Run** the unit suite. Expected: PASS.
- [ ] **Step 5: Commit** `refactor: drop what the unfinished quarters needed (Task 14)`.

### Task 15: All checks, docs and the third pull request

- [ ] As Task 6. `CLAUDE.md` then says how a new service is added: its name in `services.ts`, its digit in `KINDS`, its logo, and its card, checked against Amazon's page before it is merged.
