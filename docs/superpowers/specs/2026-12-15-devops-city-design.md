# DevOps City — Design

Date: 2026-12-15
Status: **draft for the owner's review.** Requested by the owner: replace the
trading-card metaphor, which is not drawing people in, with an explorable open
world where every DevOps topic is a house or building styled after a world
culture, served at `devops-city.nghuy.link`. Nothing here is built yet. Calls
marked *(guess)* are the planner's and are listed again under
[Open questions](#open-questions) for the owner to confirm or overturn.

Once this spec is approved, the task-by-task plan follows the repo's usual
trail at `docs/superpowers/plans/2026-12-15-devops-city.md`.

## Intent

A deck of 49 cards reads like homework. A town you can wander reads like a
game: you see the whole subject at once, related ideas sit next to each other,
and you click a building because it looks interesting, not because it is next
in a pile. The content (definition, keywords, components, how it works) stays
exactly as it is; what changes is how a learner finds and remembers it.

## Goals

- One explorable map, "DevOps City", holding all 49 existing concepts as
  buildings, grouped into districts.
- Each district has its own architectural style drawn from a world culture,
  chosen so the culture's buildings carry a metaphor for the topic.
- Clicking (or tapping, or pressing Enter on) a building opens its definition,
  keywords, components and how-it-works steps.
- Works on a 320px phone and a wide desktop, by mouse, touch and keyboard.
- Live at `https://devops-city.nghuy.link`, on the same static, no-backend
  S3 + CloudFront footing as the TCG.

## Non-goals (for the first release)

- No server, accounts, multiplayer or leaderboards. The "no backend" rule in
  `docs/architecture.md` still holds.
- No new concept content. New cards (e.g. from
  `docs/Core Cloud Concepts for DevOps Engineers on AWS.md`) are a later,
  data-only change, and the layout leaves room for them.
- No walking avatar in the first release (see Phase 6). *(decided by the
  owner, 2026-12-15)*

## Visual direction

The reference is the network lessons on
[designed-to-scale.vercel.app](https://designed-to-scale.vercel.app/), looked
at on 2026-12-15. What makes it work, in words we can build from:

- **Isometric diagrams drawn in SVG** (no canvas, no WebGL): slabs and blocks
  on a faint isometric grid, with a soft drop shadow under each slab.
- **Warm paper palette**: cream background (about `#F4EBE0`), dark warm-brown
  outlines around 2.4px, pastel fills (sage, lilac, peach, sky) per group.
- **Chunky "sticker" UI**: pill labels with a thick outline, buttons with a
  hard offset shadow, monospace type throughout.
- **A three-column learning shell on desktop**: a course outline on the left,
  the diagram in the middle, a step-by-step explanation on the right with
  Back/Next and a numbered stepper under the diagram.

We take the *style*, not the site. All art, icons and code for DevOps City are
drawn and written fresh for this repo; no SVG, CSS or script from that site is
copied or traced. *(This is a hard rule, not a guess.)* The palette becomes a
new token block in our own `globals.css`, the same way neon and sketch are
token blocks today, so components never hold a colour.

## Decision 1: a new site alongside the TCG, or a replacement?

| Option | What it means | For | Against |
| --- | --- | --- | --- |
| **A. New site alongside** *(recommended)* | A second app in this repo, sharing the concept data, deployed to its own bucket and distribution at `devops-city.nghuy.link`. TCG stays at `tcg.nghuy.link`. | TCG keeps working (and keeps its installed PWA users) while the city is built over several releases. One source of truth for content, so the two never drift. Either can be retired later with a redirect. | Two apps to keep green in CI. Two deploy targets. |
| B. Replace in place | Rewrite `frontend/` as the city and point both domains at it. | One app. | The TCG is gone the day the first rough map ships; a long rewrite on `main` while `main` deploys to production. |
| C. One app, two routes | Add `/city` to the existing Next.js app and alias the new domain to the same distribution. | Smallest infra change. | Both experiences share one bundle, one service worker and one set of `globals.css` rules written around the deck; the city would inherit the deck's constraints. |

**Decided 2026-12-15 by the owner: A.** Keep a review point after Phase 5: if the city is
clearly the better way in, retire the TCG by redirecting `tcg.nghuy.link` to
the city with a CloudFront Function (a one-line, reversible change).

## Decision 2: rendering approach

| Approach | Verdict |
| --- | --- |
| **Isometric SVG in React** *(recommended)* | Matches the reference, which is itself SVG. Every building is a real DOM element, so it can be a focusable button with an accessible name, and Playwright and Testing Library can find it by role. Crisp at every zoom. 49 buildings is small for SVG if each building stays inside a path budget. No new runtime dependency, so the repo's "only `next`, `react`, `react-dom`" rule holds. |
| Canvas 2D / PixiJS | Faster for thousands of sprites, which we do not have. Hit-testing, focus, screen-reader names and test queries all have to be rebuilt by hand. PixiJS is a new dependency. |
| Three.js / react-three-fiber | Real 3D and camera rotation, but roughly 150KB+ of new dependencies, a WebGL context that some low-end phones drop, and the same accessibility rebuild. Far from the flat illustrated look we are after. |
| Pre-rendered image map | Cheapest, but every art change is an export, and no hover, animation or theme. |

How the SVG map is built:

- **Projection** lives in one pure module, `src/lib/iso.ts`: tile `(col, row)`
  to screen `(x, y)` with a 2:1 diamond, plus depth sorting by `col + row` so
  nearer buildings paint over farther ones. Unit-tested on its own.
- **Camera**: one `<g transform>` holding the world. Drag or one-finger pan,
  wheel or pinch zoom (clamped), `+`/`-`/arrow keys, and a "fit city" button.
  Written by hand with pointer events; no gesture library. *(guess: a
  dependency-free camera is ~200 lines and worth owning)*
- **Building kits**: each district has a small set of building components
  (`<VeniceHouse/>`-style, but ours), built from shared primitives
  (iso box, roof, arch, dome, door) so a district's style is mostly palette
  and roofline. Repeated props (trees, lamps, boats) are `<symbol>` + `<use>`.
  Budget *(guess)*: ≤ 120 SVG elements per building, ≤ 8,000 in the whole
  world, checked by a unit test.
- **Ambient life**: small dots travelling along roads and bridges ("packets"),
  boats in the harbour, smoke from a chimney, all CSS `offset-path`
  animations so nothing runs on a JS timer. All of it stops under
  `prefers-reduced-motion`.
- **Level of detail**: zoomed out, districts show as coloured islands with
  their name; labels on individual buildings fade in past a zoom threshold so
  a phone screen does not turn into a wall of text.

## Information panel

Clicking a building opens its card content, laid out like the reference's
right-hand lesson rail:

- **Desktop (≥1024px)**: a right-hand panel beside the map. The map pans so
  the chosen building sits in the visible area, and the building gets a
  highlighted outline.
- **Phone**: a bottom sheet over the map, half height, draggable to full.
- Content order: title and district chip → definition → keywords as pills →
  components → "How it works" as a numbered stepper with Back/Next, echoing
  the reference's step-through.
- Previous/Next walk to the next building *in the same district*, so a
  learner can tour a district without hunting on the map.
- Every building has its own URL, `/b/<id>/`, generated by the static export
  (`generateStaticParams` over the 49 ids). Opening the URL opens the map with
  that panel open, so a building can be shared or bookmarked. Escape or the
  close button returns focus to the building.

The card photos and sketch drawings are **not** used on the map. *(guess:
the buildings replace them; the panel could show the sketch as a "blueprint"
later if it is missed.)*

## Data model and reuse

The concept content does not change. `ConceptCardData` already has everything
the panel shows. What is new is *where* each concept stands.

```ts
// shared: the existing type and array, moved, not rewritten
import type { ConceptCardData } from "@devops/concepts";

// city/src/data/districts.ts
interface District {
  readonly id: DistrictId;          // "harbour" | "medina" | ...
  readonly title: string;           // "Relay Bazaar"
  readonly culture: string;         // "Persian caravan towns"
  readonly blurb: string;           // why this culture fits the topic
  readonly origin: TilePoint;       // top tile of the district on the world grid
  readonly size: { cols: number; rows: number };
}

// city/src/data/placements.ts
interface Placement {
  readonly conceptId: ConceptCardData["id"];
  readonly district: DistrictId;
  readonly tile: TilePoint;         // relative to the district origin
  readonly building: BuildingKind;  // which component draws it
  readonly facing?: "left" | "right";
}
```

Placement is deliberately a separate file keyed by `id`, not new fields on
`ConceptCardData`, so the TCG's content-contract test and its data stay
untouched, and adding a building is "one card object + one placement line".

A layout contract test (like today's content-contract test) enforces:
every concept is placed exactly once and nothing unknown is placed; no two
footprints overlap; every placement is inside its district; every
`BuildingKind` has a component; the element budget holds.

Shared code (`ConceptCardData`, `conceptCards`, `filterCards`) moves into a
pnpm workspace package `packages/concepts`, imported by both apps. The TCG's
imports change path and nothing else; its existing tests prove it. *(guess:
the alternative, a tsconfig path into `frontend/src`, is quicker but couples
the city to the TCG's folder layout.)*

## Districts and cultures

The 49 concepts carry five `type`s. NETWORK has 18, too many for one
district, so it is split into the internet's own protocols and AWS's private
network, giving six districts. Each culture is picked because its everyday
buildings already tell the topic's story. **This mapping is a proposal for
the owner to change freely.** *(guess)*

| District | Topics | Culture and style | Why it fits |
| --- | --- | --- | --- |
| **Relay Bazaar** | Internet protocols (8) | Persian caravan towns: domed caravanserais, wind-catcher towers, relay posts along a caravan road | Persia's old relay-post network passed messages station to station, which is what packets, proxies and DNS do. |
| **Walled Medina** | AWS VPC networking (10) | North African medina: a walled town, named gates, courtyard houses, winding lanes | A VPC *is* a walled private town; the internet gateway and NAT gateway are its gates, subnets its quarters, route tables its signposts. |
| **Castle Town** | Security (14) | Japanese castle town: a keep behind moats and gates, guardhouses, a seal-maker's shop | Layered gates and checkpoints are defence in depth; a carved personal seal is a natural picture of certificates and signing. |
| **Merchant Quay** | Platform (9) | Dutch canal merchants: tall gabled warehouses with hoist beams, a windmill, a land registry | Warehouses and hoists for queues and caches; the land registry is Terraform state; a lookout tower for monitoring. |
| **Helmsman Harbour** | Kubernetes (5) | Greek island harbour: white-and-blue houses on a harbour full of boats | "Kubernetes" is Greek for helmsman. Ships, quays and a harbour master map neatly onto pods, nodes and the cluster. |
| **Round House Village** | Compute (3) | Fujian earthen round houses (tulou) and pop-up market stalls | A tulou houses many families inside one shared wall, like processes in a container; a stall that opens only when a customer comes is serverless. |

Building-by-building proposal:

| Concept | District | Building |
| --- | --- | --- |
| Proxy | Relay Bazaar | Relay post where couriers swap |
| Reverse Proxy | Relay Bazaar | Caravanserai gatehouse that receives every caravan for the inns behind it |
| CDN | Relay Bazaar | Chain of small depots along the road, stocked from the main warehouse |
| DNS | Relay Bazaar | Scribe's directory house with a big ledger |
| OSI Model | Relay Bazaar | Seven-storey wind-catcher tower, one storey per layer |
| TCP | Relay Bazaar | Registered courier office (signed receipts) |
| UDP | Relay Bazaar | Town crier's platform (shout and move on) |
| gRPC | Relay Bazaar | Translator's booth with a fixed phrasebook |
| AWS VPC | Walled Medina | The medina wall itself, drawn as the district boundary, with a plaque building |
| AWS Subnet | Walled Medina | Quarter gatehouse (one public quarter, one private) |
| AWS CIDR | Walled Medina | Surveyor's house with a plot map |
| AWS Route Table | Walled Medina | Signpost tower at the main crossroads |
| AWS Internet Gateway | Walled Medina | Great main gate |
| AWS NAT Gateway | Walled Medina | Side gate that lets residents out but nobody in |
| AWS Transit Gateway | Walled Medina | Central caravan hub linking several medinas |
| AWS VPC Endpoint | Walled Medina | Private covered passage straight to a neighbour |
| AWS ALB | Walled Medina | Riad host who seats guests by what they ask for |
| AWS NLB | Walled Medina | Fast porters' lodge at the gate |
| SSL / TLS | Castle Town | Two sealed-letter offices, the old and the new |
| SSH | Castle Town | Locked side door with a key-holder |
| Public CA / Private CA | Castle Town | The lord's seal office / the house steward's seal office |
| JWT | Castle Town | Travel-pass stamping booth |
| OIDC / SAML / SSO | Castle Town | Three wings of one checkpoint house |
| AWS IAM Role / IAM Policy | Castle Town | Office of appointments / rulebook archive |
| RBAC | Castle Town | Guild hall with rank banners |
| AWS Security Group | Castle Town | Guard post at each house door |
| AWS Network ACL | Castle Town | Moat bridge checkpoint for a whole ward |
| NGINX | Merchant Quay | Quay-front trading house |
| Kafka | Merchant Quay | Canal-side warehouse with a long conveyor of crates |
| Redis / Redis Cluster | Merchant Quay | Corner shop / row of linked corner shops |
| Terraform State | Merchant Quay | Land registry office |
| Prometheus / Federation | Merchant Quay | Windmill lookout / central lookout gathering from the others |
| AWS Stateless / Stateful Services | Merchant Quay | Market stalls anyone can staff / a vault-backed counting house |
| Kubernetes Cluster | Helmsman Harbour | Harbour master's house overlooking the whole bay |
| Kubernetes Node | Helmsman Harbour | Quay berth |
| Kubernetes Pod | Helmsman Harbour | Boat at a berth |
| Kubernetes ReplicaSet | Helmsman Harbour | Boatyard that keeps N boats afloat |
| Kubernetes Deployment | Helmsman Harbour | Shipwright's office that plans the fleet's refits |
| Container | Round House Village | Round earthen house |
| AWS Lambda | Round House Village | Pop-up stall |
| Lambda Throttle | Round House Village | Queue gate in front of the stalls |

Cultural care *(hard rule)*: draw everyday civic and domestic buildings only,
never temples, shrines, mosques, churches or other sacred sites; no costumed
people or caricature; each district's `blurb` names the real tradition it
borrows from. Before the art phase, collect reference photos per district so
the shapes are grounded rather than stereotyped.

Room to grow: the cloud-concepts notes (high availability, RTO/RPO, deploy
strategies…) would fit future districts, e.g. Andean terraces for storage and
data, Sahel earthen towns for reliability. The world grid leaves empty plots
for them.

## Page shell

Borrowing the reference's three-column idea without its layout:

- **Top bar**: city name, search (reusing `filterCards`; results fly the
  camera to the building), district jump menu, theme toggle.
- **Left (desktop) / menu (phone)**: the district directory, also the
  accessible list view of every building, for anyone who does not want to
  pan a map. Screen readers get this list as the primary route.
- **Centre**: the map.
- **Right (desktop) / bottom sheet (phone)**: the information panel.
- A short first-visit tour (three steps: pan, zoom, click a building).
- Themes: "day" (the paper palette) first; a "night" token block with lit
  windows later. *(guess)* The TCG's neon/sketch themes are not carried over.

## Infrastructure, DNS and certificate

Nothing below is applied without the owner's go-ahead.

- **New Terraform root** `infra/envs/city-prod/`, with its own state key
  `city-prod/terraform.tfstate` in the existing state bucket and lock table.
  It reuses `modules/domain` and `modules/frontend` unchanged in shape, with
  `site_domain = "devops-city.nghuy.link"`, `name_prefix = "devops-city-prod"`
  and a new bucket name. A separate root means a city apply can never touch
  the TCG's resources. *(guess: preferred over adding a second module
  instance to `envs/prod`.)*
- **Certificate**: a new ACM certificate in `us-east-1` for exactly
  `devops-city.nghuy.link`, DNS-validated by a record in the existing
  `nghuy.link.` zone. The zone stays external; we only add records to it.
- **DNS**: A and AAAA alias records for `devops-city.nghuy.link` to the new
  distribution, same as the TCG's.
- **Module tweak**: both modules hard-code the tag `Project = "DevOps TCG"`.
  Add a `project` variable defaulting to that, so the TCG's plan shows no
  change and the city can tag itself "DevOps City".
- **Headers/CSP**: the current policy (`default-src 'self'`, inline styles and
  scripts allowed for the Next export) covers inline SVG and a self-hosted
  font, so no change is expected.
- **IAM**: the deploy and plan roles are managed outside this repo. Their
  policies must allow the new bucket, distribution, certificate and records,
  likely by widening a resource pattern from `devops-tcg-*` to also cover
  `devops-city-*`. **Needs the owner**, since the roles are not in code.
- **GitHub**: new variables `CITY_SITE_BUCKET_NAME` and `CITY_SITE_DOMAIN`;
  either reuse the protected `production` environment or add
  `production-city` so the two can be approved separately. *(guess: reuse.)*
- **Cost**: one more bucket and distribution; for a static site this is cents
  a month.

## Deploy pipeline

- `quality.yml` runs the pnpm gate for both apps (one job matrix) and the
  Terraform checks for both roots.
- A new `deploy-city.yml` mirrors `deploy.yml` stage for stage (preflight →
  build/test → protected OIDC apply → sync → invalidation → `sw.js` last →
  smoke check → notify), triggered on pushes to `main` that touch `city/**`,
  `packages/**` or `infra/envs/city-prod/**`.
- `deploy.yml` gains a matching path filter so city-only commits no longer
  redeploy the TCG; a change to `packages/concepts` deploys both.
- The city reuses the PWA pattern (`build-sw.mjs`) in Phase 5, on its own
  domain so the two service workers never share a scope.

## Testing

- **Unit (Vitest)**: isometric projection and depth order; camera maths
  (clamping, zoom about the pointer, fit-to-bounds); the layout contract;
  the panel renders all four content sections for a building; district
  Previous/Next wraps; search flies to the right building.
- **E2E (Playwright, both existing projects: desktop and 320×700 mobile)**:
  the map shows 49 buildings, each a button named after its concept; click,
  tap and Enter open the panel with the right title; Escape closes it and
  returns focus; `/b/dns/` opens with DNS showing; drag and pinch move the
  camera (touch emulation); no horizontal document overflow at 320px; reduced
  motion stops ambient animation; the directory list reaches every building
  without the map.
- **Visual**: per-district screenshots compared in CI on Linux, because that
  is where the TCG has already been bitten by Chromium-on-Linux differences.
- **Performance**: a pan-and-zoom run on the mobile project with 4× CPU
  throttling must hold a usable frame rate *(guess: ≥ 30fps)*, plus a JS
  bundle budget.
- **Infra**: `.tftest.hcl` tests with mock providers for `city-prod`, like the
  existing roots; `terraform validate`, `tflint`, `checkov` cover it in CI.
- **Accessibility**: axe check in e2e; every building has an accessible name;
  the panel is a labelled region or dialog; contrast holds in the paper
  palette.

## Phases

Each phase is one or more small PRs and ends in something you can look at.

0. **Agree the design.** The owner answers the open questions; this spec is
   updated and approved, then the task-by-task plan is written.
1. **Workspace.** pnpm workspace, `packages/concepts` extracted with the TCG
   still green, empty `city/` Next.js static-export app, CI running both.
   No infra yet.
2. **Grey-box city.** Projection, camera, ground grid, six district islands,
   49 plain iso blocks in the right places, labels, click-to-panel, deep links,
   directory list, search. Fully testable before any art exists.
3. **Go live.** `infra/envs/city-prod`, IAM change, `deploy-city.yml`, first
   deploy of the grey-box to `devops-city.nghuy.link`. *(Needs approval: it
   creates AWS resources and DNS records.)*
4. **Art, one district per PR.** Building kit and palette for each district,
   starting with Helmsman Harbour (only 5 buildings, the clearest metaphor)
   as the style pilot to review before drawing the other five.
5. **Life and polish.** Ambient animation, first-visit tour, mobile bottom
   sheet tuning, night theme, PWA install and offline. Review point: keep or
   retire the TCG.
6. **Game layer (optional).** A walking character, a "passport" that stamps
   each building visited (stored in the browser), and guided routes such as
   "follow one request from DNS through the ALB to a pod".

## Open questions

1. ~~Alongside or replace?~~ **Decided: a new site alongside the TCG** (owner,
   2026-12-15); retiring the TCG is reviewed after Phase 5.
2. ~~How much "game"?~~ **Decided: free camera exploration first** (owner,
   2026-12-15): pan, zoom and click buildings; a walking avatar only in Phase 6.
3. **District cultures.** Are the six cultures above the ones you want, and is
   there a culture you would especially like included (for example
   Vietnamese)?
4. **Progress tracking.** May the city remember which buildings a learner has
   opened (browser storage only, like the theme setting already does)? It is
   what makes Phase 6's passport possible.
5. **AWS roles.** Who manages the deploy and plan roles' policies, and may
   they be widened to cover `devops-city-*` resources?
6. **Old artwork.** Drop the card photos and sketches from the city, or show
   the sketch in the panel as a "blueprint"?
7. **Working on `main`.** The repo convention is to commit straight to `main`,
   which deploys. For a multi-PR build, may the city work go through branches
   and pull requests instead?
