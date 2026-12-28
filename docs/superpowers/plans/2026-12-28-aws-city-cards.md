# Service Cards and Addresses Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give each of Cloud City's 282 services its full card and its own address, such as `/aws/s3/`, still as a trial that nothing links to.

**Architecture:** The card texts are one JSON file in the repo. The build splits it into a file for each quarter, which the card fetches when it opens. A page for each service carries its own text as server-rendered markup, shown on a cover until Cloud City stands behind it. The address rules are one small pure module that `CityShell` and the second city share.

**Tech Stack:** Next.js 14 static export, React 18, Vitest, Playwright. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-28-aws-city-cards-design.md`

**Source of the texts:** `/mnt/project-files/aws-city/source/cards.json` (sha256 `decd08f5…51b9f0`, 282 cards).

## Global Constraints

- DevOps City without `?aws=1`: first load at most 228,000 bytes (Brotli), the map's markup byte for byte the same, 3D at most 249,600 bytes.
- `/aws/` pages and texts are never installed by the worker. Travelling to Cloud City costs at most 2,048 bytes more than on `main`.
- Each quarter's text file is at most 9,000 bytes gzipped.
- Code of the second city takes what it needs of the first load from `towns/lent.ts`, and never imports it. `cards.json` is imported only by server components, build scripts and tests.
- Ids stay `aws/<slug>`. Addresses are `/aws/<slug>/` and `/aws/`.
- Nothing links to `/aws/` for a visitor who is not on the trial, and its pages carry `robots: noindex`.
- No AWS logos or icons. External links are `https`, with `rel="noreferrer"`, in the same tab.
- Exact copy: "a guide to AWS services"; "Not yet checked against Amazon's pages."; "No longer open to new customers."; "In preview."; "Ends on March 31, 2027." and "Ended on December 7, 2026."; "Cloud City is not affiliated with Amazon."; "This card's text could not load." with a button "Try again"; "Amazon's page for S3".
- One commit per task, conventional style, ending with the task number. One pull request. Nothing merges without Huy, because merging deploys.

## Review Focus

1. **A service's address is opened on a bad connection:** its text is readable at once, a message says the city could not load, and there is a way to try again and a way to DevOps City. → Task 6.
2. **Previous or Next is pressed before a quarter's text has come:** the card shows the service last asked for, never another one's text. → Task 4.
3. **Back from a service to DevOps City's home address:** the camera and the robot go home too, and Cloud City does not take the front again. → Task 5.
4. **An installed app opens `/aws/sqs/` offline, never opened before:** Cloud City opens with SQS's name and the "could not load" line, if its files were kept; otherwise the cover says so. → Task 8.
5. **The card's text arrives after the camera has flown to it, or while the visitor pans:** the card does not jump and the camera does not fly again. → Task 4.

## Files

| File                                                 | Holds                                                              |
| ---------------------------------------------------- | ------------------------------------------------------------------ |
| `city/src/towns/aws/cards.json`                      | The 282 texts, one card a line, in walking order                   |
| `city/src/towns/aws/cards.ts`                        | The `ServiceText` type, and the notes for a status and date        |
| `city/scripts/cards.mjs`                             | Writes `public/towns/aws/cards/<quarter>.json` and `keywords.json` |
| `city/src/towns/aws/useServiceText.ts`               | Fetches and keeps a quarter's texts                                |
| `city/src/towns/aws/related.ts`, `InCloudCity.tsx`   | The 18 links between the cities                                    |
| `city/src/lib/addresses.ts`                          | From an address to a building and back                             |
| `city/src/app/aws/page.tsx`, `app/aws/[id]/page.tsx` | The pages                                                          |
| `city/src/components/Arrival.tsx`                    | The cover with a service's text, until its city is there           |

---

### Task 1: The texts, checked

**Files:** Create `cards.json`, `cards.ts`, `cards.test.ts` in `city/src/towns/aws/`, and `city/src/towns/aws/ATTRIBUTION.md`.

**Produces:**

```ts
export interface ServiceText {
  readonly id: string; // "aws/s3"
  readonly name: string; // "Amazon Simple Storage Service"
  readonly definition: string;
  readonly keywords: readonly string[];
  readonly components: readonly {
    readonly name: string;
    readonly description: string;
  }[];
  readonly howItWorks: readonly {
    readonly title: string;
    readonly description: string;
  }[];
  readonly url: string;
  readonly status?: "preview" | "ending";
  readonly ends?: string; // "2027-03-31"
}
// "Ends on March 31, 2027." until the end of that day, then "Ended on …".
export const noteFor: (
  service: {
    readonly closed: boolean;
    readonly status?: ServiceText["status"];
    readonly ends?: string;
  },
  today: Date,
) => string | undefined;
export const CHECKED: ReadonlySet<string>; // quarter ids, empty for now
```

- [ ] **Step 1: Write the failing tests.** Against `QUARTERS`: the same 282 ids in the same order; each with a definition of at most 200 characters, exactly 5 keywords, 5 or 6 components (name ≤ 40, description ≤ 130), exactly 4 steps (≤ 150), at most 960 characters in all; `url` starts with `https://` on `docs.aws.amazon.com`, `aws.amazon.com`, `repost.aws` or `kiro.dev`; 8 cards with `status: "ending"` and a valid `ends`, 2 with `"preview"`. For names: `aws/s3`, `aws/ec2`, `aws/iam`, `aws/sqs` and `aws/vpc` have the full names "Amazon Simple Storage Service", "Amazon Elastic Compute Cloud", "AWS Identity and Access Management", "Amazon Simple Queue Service" and "Amazon Virtual Private Cloud" (a prefix match, so that "(S3)" may follow). `noteFor`: the four lines in Global Constraints, with `ends: "2026-12-07"` on 2026-12-07 still "Ends on" and on 2026-12-08 "Ended on"; undefined for an ordinary service.
- [ ] **Step 2:** `pnpm --dir city exec vitest run src/towns/aws/cards.test.ts`. Expected: FAIL, no such module.
- [ ] **Step 3: Convert the source** with a throwaway script. Pair inside each group by name without "Amazon", "AWS" and brackets; pair the 26 abbreviations by hand, and print all 282 pairs and read them. Keep the texts word for word. The 21 closed services keep their flag in `services.ts` and get no `status`.
- [ ] **Step 4:** Implement `cards.ts`. Run the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(city): bring in the service card texts (Task 1)`.

### Task 2: A file for each quarter

**Files:** Create `city/scripts/cards.mjs`, `city/scripts/cards.test.ts`. Modify `city/package.json` (`"cards": "node scripts/cards.mjs"`, run by `dev` and `build` after `model`).

**Produces:** `/towns/aws/cards/<quarter id>.json`, a `Record<slug, Omit<ServiceText, "id">>`, and `/towns/aws/cards/keywords.json`, a `Record<slug, string[]>`.

- [ ] **Step 1: Failing tests:** `writeCards(dir)` into a temporary folder writes 24 files; together the quarters hold every service once; the largest is at most 9,000 bytes gzipped; `keywords.json` has all 282; a second run leaves no stale file.
- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Implement `export const writeCards = async (dir) => {…}`. It must run after `build-model.mjs`, which empties `public/towns/aws/`. **Step 4:** PASS, and `pnpm --dir city build` writes the 24 files.
- [ ] **Step 5: Commit** `feat(city): split the card texts by quarter (Task 2)`.

### Task 3: One card body for both cities

**Files:** Modify `BuildingPanel.tsx`, `towns/lent.ts`, `useTowns.ts`. Test `BuildingPanel.test.tsx`.

**Produces:**

```ts
export function PanelBody(props: {
  readonly id: string;
  readonly titleId: string;
  readonly title: string;
  readonly text: Pick<
    ConceptCardData,
    "definition" | "keywords" | "components" | "howItWorks"
  >;
  readonly expanded: boolean;
  readonly readingMore: MutableRefObject<boolean>;
  readonly picture?: ReactNode; // above the components
  readonly after?: ReactNode; // below How it works
}): JSX.Element;
export function ReadMore(props: {
  titleId;
  expanded;
  readingMore;
  onToggle;
}): JSX.Element;
```

- [ ] **Step 1:** Save the panel's markup, peeked and expanded, for `dns` and `aws-vpc` from `main` as an inline snapshot test. It passes now.
- [ ] **Step 2:** Move the scrolling body and the Read more button out into these two, and lend them. **Step 3:** The snapshot and every existing panel test pass unchanged.
- [ ] **Step 4: Commit** `refactor(city): share the card's body between the cities (Task 3)`.

### Task 4: The service's card

**Files:** Create `useServiceText.ts` and its test. Modify `ServiceCard.tsx`, `CityShell.tsx` (hands it `expanded` and `onToggleExpanded`), `globals.css`. Test `ServiceCard.test.tsx`, `Travel.test.tsx`.

**Produces:**

```ts
export type TextState =
  | { readonly status: "loading" }
  | { readonly status: "failed"; readonly retry: () => void }
  | { readonly status: "ready"; readonly text: Omit<ServiceText, "id"> };
export const useServiceText: (building: ServiceBuilding) => TextState;
```

Quarters are kept in a module-level map of promises; one that fails is dropped from it.

- [ ] **Step 1: Failing tests.**
  - The card opens at once with name, quarter and tour, then shows the definition and five keywords; Read more adds components, four steps and the link "Amazon's page for S3".
  - The full name stands under the title. The status note and "Not yet checked against Amazon's pages." are there; the second goes when the quarter is in `CHECKED`.
  - One fetch for a quarter however many of its cards open; Next inside it shows its text with no loading state.
  - Two cards from two quarters, the first answering last: only the second's text is ever shown (Review Focus 2).
  - A failed fetch says "This card's text could not load."; "Try again" fetches again; Previous, Next and Close work meanwhile.
  - While loading, the body holds the height of a usual peek (`.card-waiting`, `min-height: 11rem`). When the text comes, the camera transform is the same before and after, also after a pan in between (Review Focus 5).
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS, with every existing `Travel.test.tsx` test except the one saying a service has no "Read more", which this step replaces.
- [ ] **Step 5: Commit** `feat(city): give each service its full card (Task 4)`.

### Task 5: Addresses

**Files:** Create `city/src/lib/addresses.ts` and its test. Modify `CityShell.tsx`, `useTowns.ts`, `Travel.tsx`. Test `Travel.test.tsx`, `CityShell.test.tsx`.

**Produces:**

```ts
export interface Address {
  readonly town: TownId;
  readonly id: string | null;
}
export const readAddress: (path: string) => Address;
// `search` is the page's own: on the trial, a DevOps address keeps ?aws=1
// (added if the visitor came by an /aws/ address) and &fps=1.
export const writeAddress: (
  to: Address,
  trial: boolean,
  search: string,
) => string;
```

`/b/dns/` is `{devops, "dns"}`, `/aws/s3/` is `{aws, "aws/s3"}`, `/aws/` is `{aws, null}`, anything else `{devops, null}`. `useTowns` loads the gate for `?aws=1` or a path under `/aws/`, and returns `trial`.

- [ ] **Step 1: Failing tests** for the table above both ways, and:
  - Without the trial every address `CityShell` writes is what it is today.
  - Picking S3 pushes `/aws/s3/`; closing it pushes `/aws/`; picking DNS on the trial pushes `/b/dns/?aws=1`.
  - Arriving in a city with no card open replaces the address with `/aws/` or `/?aws=1`, adding no step to Back.
  - Back from `/aws/s3/` to `/aws/` closes the card. Back to `/?aws=1` flies home, and after 3 s the 99 buildings are in front and the robot at `SPAWN` (Review Focus 3). Forward to `/aws/s3/` opens S3 again.
  - Back to `/b/dns/?aws=1` while S3 is still loading opens DNS, and S3 does not pull the visitor away afterwards.
- [ ] **Step 2:** FAIL. **Step 3:** Implement; `onPopState` reads the address and either selects, or binds the service, or travels. **Step 4:** PASS. In existing tests, only the expected address of an open service (`/`) and of a trial's DevOps building may change.
- [ ] **Step 5: Commit** `feat(city): give each service its own address (Task 5)`.

### Task 6: A page for each service

**Files:** Create `app/aws/page.tsx`, `app/aws/[id]/page.tsx`, their tests, `components/Arrival.tsx` and its test. Modify `CityShell.tsx`, `Travel.tsx`, `globals.css`.

**Produces:** `CityShell` takes `arrival?: { readonly id: string | null; readonly preview: ReactNode }`. The preview is server-rendered markup from `cards.json`: name, full name, quarter, notes, definition, keywords, components, steps and Amazon's link. `Arrival` covers the map in `--sand` with it, until the second city is in front. If `CityShell` starts without `arrival` on a path under `/aws/`, it arrives there without a preview.

- [ ] **Step 1: Failing tests.**
  - `generateStaticParams` gives 282 ids; `dynamicParams` is false; S3's title is "S3 · Cloud City", its description the definition, its canonical `/aws/s3/`, and `robots` is `{ index: false }` on both pages.
  - The rendered page holds S3's definition before any effect runs.
  - The city comes to the front with no journey: the cover goes, the camera is at S3, its card is open and its heading focused, and "Go to DevOps City" is there. At `/aws/` the whole of Cloud City is shown and no card is open.
  - While covered, the map is `inert` and hidden from screen readers.
  - If the city fails to load, or the gate itself does, the cover keeps the text and says "Cloud City could not load. Check your connection and try again.", with buttons "Try again" and "Go to DevOps City" (Review Focus 1).
- [ ] **Step 2:** FAIL. **Step 3:** Implement; the arrival is a bound building that jumps where a pick flies. **Step 4:** PASS, and `pnpm --dir city build` writes `out/aws/index.html` and 282 `out/aws/<slug>/index.html`, each under 20 KB.
- [ ] **Step 5: Commit** `feat(city): open the city on a service's address (Task 6)`.

### Task 7: Name line, search by keyword, and links between the cities

**Files:** Create `related.ts`, `InCloudCity.tsx`, tests. Modify `towns/town.ts` (`Town.tagline?`), `towns/aws/town.ts`, `CityShell.tsx`, `ServiceDirectory.tsx`, `Directory.tsx` (`Listing.foot?`), `BuildingPanel.tsx` (`after?`), `ServiceCard.tsx`, `gate.ts`.

`RELATED` pairs a DevOps card with a service slug:

- `lambda`: `aws-lambda`, `lambda-throttle`
- `iam`: `aws-iam-role`, `aws-iam-policy`
- `elb`: `aws-alb`, `aws-nlb`
- `vpc`: `aws-vpc`, `aws-subnet`, `aws-cidr`, `aws-route-table`, `aws-nat-gateway`, `aws-internet-gateway`, `aws-transit-gateway`, `aws-security-group`, `aws-network-acl`, `aws-vpc-endpoint`
- `route-53`: `route-53-routing-failover`
- `well-architected-tool`: `well-architected-framework`

- [ ] **Step 1: Failing tests.**
  - All 18 pairs name a real card and a real service.
  - VPC's card, read in full, has "In DevOps City" with ten links; AWS Lambda's has "In Cloud City" with Lambda. Each opens the other city's building and its card. Without the trial, AWS Lambda's card has no such part.
  - "a guide to AWS services" stands beside "Cloud City" in the header, and under it below 640px; DevOps City's header is unchanged.
  - Searching "queue" lists SQS once `keywords.json` has come, and by name alone until then or if it never does. Typing "s3" still puts S3 first.
  - The list of services ends with "Cloud City is not affiliated with Amazon."; DevOps City's does not.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(city): lead between the cities and search by keyword (Task 7)`.

### Task 8: Offline, limits, and step 2's leftovers

**Files:** Modify `build-sw.mjs`, `sw-template.js`, `size.test.ts`, `stand.ts`, `unpack.ts`, `Travel.tsx`, `useLifted.ts`, `.github/workflows/deploy-city.yml` (smoke check `/aws/s3/`), and their tests.

- [ ] **Step 1: Failing tests.**
  - The precache list holds nothing under `/aws/`, `/towns/` or the `app/aws` chunks; a page under `/aws/` is kept once opened, and only if it answered 200.
  - `size.test.ts`: first load at most 228,000, replacing the sum of past figures with a one-line history; every quarter file at most 9,000 gzipped; the first scripts hold no service's definition.
  - A service opened before its 3D arrives has its ring as soon as the city stands (`lift` is called again).
  - `addTown` on a scene that has ended touches nothing; ending the scene stops the worker (`unpackAws(signal: AbortSignal)`).
  - The "could not load" message goes when the visitor picks another building.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS, after a build.
- [ ] **Step 5: Commit** `feat(city): keep opened service pages offline (Task 8)`.

### Task 9: In a real browser, and the docs

**Files:** Modify `e2e/towns.spec.ts`, `CLAUDE.md`, `docs/architecture.md`.

- [ ] **Step 1: Browser tests** on `chromium`, `mobile` and `chromium-3d`: open `/aws/s3/` cold and read its definition; Read more; Next; Back; close to `/aws/`; refresh; go to DevOps City by the link on VPC's card; an unknown `/aws/nope/` answers 404; no serious accessibility fault with the card open and on the cover; offline, S3's page opens again and an unopened one shows its name (Review Focus 4).
- [ ] **Step 2: Docs:** in `CLAUDE.md`'s "Two cities, one map", the texts, the addresses, the arrival and how to edit a card; the same in short in `docs/architecture.md`.
- [ ] **Step 3: Look at it** at 2x on a phone and a wide screen, drawn and in 3D: S3 peeked and read in full, VPC's links, the header with its line, the cover, the failed cover. Save them in `/mnt/project-files/aws-city/cards/`.
- [ ] **Step 4: The whole gate, once:** format, lint, types, unit tests with coverage, `packages/concepts` tests, build, size test, all Playwright projects, the markup comparison and the 3D picture comparison with `main`.
- [ ] **Step 5: Commit** `docs(city): describe the service cards (Task 9)`.

Then one fresh review of the whole branch, one pass of fixes, and the pull request.
