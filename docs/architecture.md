# DevOps TCG Architecture

DevOps TCG is a static, read-only study deck. It has no server runtime or
application data plane beyond CloudFront reading committed static files from a
private S3 origin.

## Runtime Request Flow

```mermaid
flowchart LR
    Browser --> R53[Route 53<br/>tcg.nghuy.link]
    R53 --> CF[CloudFront<br/>ACM HTTPS]
    CF -->|Origin Access Control| S3[(Private S3<br/>static export)]
```

Route 53 A and AAAA aliases target CloudFront. CloudFront redirects HTTP to
HTTPS, negotiates TLS with an ACM certificate created in `us-east-1`, applies
browser security headers, and signs origin requests with OAC. The S3 bucket
rejects public access and permits object reads only from the distribution ARN.

## Delivery Flow

```mermaid
flowchart TD
    PR[Pull request] --> Quality[Frontend + Terraform + Security checks]
    Quality --> Plan[Conditional Terraform plan via OIDC]
    Main[Push to main] --> Deploy[Protected production environment]
    Deploy --> Apply[Terraform apply via OIDC]
    Apply --> Build[Next.js static export]
    Build --> Sync[S3 sync --delete]
    Sync --> Invalidate[CloudFront invalidation]
    Invalidate --> Smoke[HTTPS smoke check]
```

The deployment workflow builds and tests the frontend before Terraform apply,
then creates a fresh deployable export after validating Terraform outputs. The
diagram groups pre-apply quality work into the protected Deploy stage and shows
the final publish sequence after infrastructure is available.

## Resource Ownership

| Directory                       | Responsibility                                                                                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/`                     | Typed card content, accessible interaction, static export, unit and browser tests                                                                                             |
| `infra/bootstrap/`              | One-time private/versioned S3 state bucket and DynamoDB lock table                                                                                                            |
| `infra/modules/domain/`         | Existing public-zone lookup, exact-domain ACM certificate, and DNS validation records                                                                                         |
| `infra/modules/frontend/`       | Private/versioned site bucket, OAC, bucket policy, CloudFront caching, HTTPS, headers, and 404 behavior                                                                       |
| `infra/envs/prod/`              | Regional providers, module composition, `tcg.nghuy.link` A/AAAA aliases, and deploy outputs                                                                                   |
| `infra/envs/city-prod/`         | The same composition for `city.nghuy.link` (see "DevOps City")                                                                                                                |
| `.github/workflows/quality.yml` | Frontend gates, offline infrastructure checks, and conditional OIDC plan                                                                                                      |
| `.github/workflows/deploy.yml`  | Staged pipeline: configuration preflight, pnpm gate, protected OIDC apply with static publish, invalidation and HTTPS smoke check, then the run report and Slack notification |

The `nghuy.link.` hosted zone is external shared infrastructure. Terraform reads
its ID and manages only records required by `tcg.nghuy.link`.

## Static Build Data

```text
ConceptCardData + local WebP
  -> Next.js static export
  -> frontend/out
  -> aws s3 sync --delete --exclude sw.js
  -> manifest.webmanifest re-uploaded with Cache-Control: no-cache
  -> CloudFront invalidation, then wait for it to complete
  -> sw.js uploaded last, with Cache-Control: no-cache
```

## Installable App (PWA)

The site is an installable Progressive Web App. `src/app/manifest.ts` emits
`/manifest.webmanifest` (standalone display, icons under `public/icons/`), the
layout sets `viewport-fit=cover` and Apple's web-app tags, and `globals.css`
pads the shell and the modal layer by the safe-area insets so nothing sits
under the notch or the home indicator.

`scripts/build-sw.mjs` runs after `next build` and writes `out/sw.js` from
`scripts/sw-template.js`, inlining every file in the export and a sha256 of
their contents. The worker precaches the whole export on install, so the deck
works offline after one visit; serves navigations network-first and
everything else cache-first; and deletes every older `devops-tcg-*` cache on
activate. A navigation that has not answered within 3 seconds gets the cached
shell instead, so weak signal never strands a launch, and a good online answer
for `/` refreshes the cached shell. A deploy that changes any file therefore
ships a new worker, and an installed app picks it up on its next launch.

The deploy publishes `sw.js` last: after the rest of the export is synced and
the CloudFront invalidation has completed. A worker that went live while the
edge still served the old shell would precache that old shell into its new
cache. It is uploaded with `Cache-Control: no-cache` so neither CloudFront nor
the browser can hold an old worker, and the deploy role needs
`cloudfront:GetInvalidation` for the wait.

`skipWaiting` and `clients.claim` move a tab that is already open onto the new
cache at once. That is safe only while the deck is one page with no client
navigation or dynamic import: a route added later would fetch its RSC payload
from the new export into old HTML. The CSP needs no change: `worker-src` and `manifest-src` fall
back to `default-src 'self'`.

The browser makes no application API calls and receives no application
credentials, cookies, or user-specific content.

## DevOps City

DevOps City (`city/`) is a second static export in the same pnpm workspace: an
explorable isometric map where each concept is a building in one of six
culture districts, opening a panel with the same definition, keywords,
components and steps the TCG card shows. It is served at
`city.nghuy.link` by the same architecture as the TCG, built from the
same modules.

```mermaid
flowchart LR
    Data[packages/concepts<br/>conceptCards] --> TCG[frontend/<br/>card deck]
    Data --> City[city/<br/>isometric map]
    Place[city/src/data<br/>districts + placements] --> City
    TCG --> TCGsite[tcg.nghuy.link<br/>envs/prod]
    City --> Citysite[city.nghuy.link<br/>envs/city-prod]
```

| Path                                | Responsibility                                                                                                                          |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/concepts/`                | The card data, its types and `filterCards`, shared by both apps as `@devops/concepts`                                                   |
| `city/`                             | The map: iso projection, painter's order, camera, building panel, directory search, one static page per building at `/b/<id>/`          |
| `infra/envs/city-prod/`             | The same `domain` and `frontend` modules for `city.nghuy.link`, with state key `city-prod/terraform.tfstate`                            |
| `.github/workflows/deploy-city.yml` | The city's staged deploy: preflight, city gate, protected OIDC apply, sync, invalidation, and an HTTPS smoke check of `/` and `/b/dns/` |

A push to `main` deploys whichever site it touches: `deploy.yml` ignores
city-only paths, `deploy-city.yml` runs only on them, and a change to the
shared package, the lockfile or `infra/modules/` deploys both. The city ships
its own service worker, published last. Everything under "Intentionally
Absent" applies to it too; its one stored key is `devops-city-time`, which
holds `day`, `dusk` or `night`.

### The 3D city

A sunlit 3D city drawn with Three.js fades in over the SVG map once that map
is on screen and the browser is idle. `?3d=0` in the address keeps the SVG.

```mermaid
flowchart LR
    Art[city/src/art<br/>SVG drawings] -- build time --> Model[city.model<br/>about 116 KB]
    Model --> Scene[city/src/scene<br/>Three.js]
    Scene --> Canvas[canvas under the map]
    Map[SVG map<br/>camera, buttons, labels] --> Canvas
```

The SVG map stays in charge: it owns the camera, every button and every
label, and it is what a visitor gets when WebGL 2, the model or the graphics
chip is missing. The model is lifted from the same drawings at build time, so
there is no second set of art. Three.js, the scene and the model stay under
250 KB together and are never part of the first load.

### The second city

`https://city.nghuy.link/?aws=1` shows a second city across the desert, with a
building for each of 282 AWS services. It is a trial: no link leads to it,
and without `?aws=1` the page asks for none of its files.

```mermaid
flowchart LR
    Own[quarters.ts<br/>24 buildings for six quarters] --> Aws
    Model[city.model] -- stamped at build time --> Aws[aws.model<br/>about 91 KB]
    Model --> Pictures[public/towns/aws<br/>a picture for each shape]
    Gate[gate chunk<br/>travel, blocks, list] -- on the way there --> Aws
    Gate -- without 3D --> Pictures
    Aws -- unpacked in a worker --> Scene[the running scene]
```

Each city is a `Town` in the same world coordinates, on one map with one camera.
Only the city in front has its buttons on the page. The offline worker keeps the
second city's files once somebody has been there, and does not install them for
everybody.

Every service has a card and a page, `/aws/s3/` for S3, not for search engines
while this is a trial. The page carries the card's text, so it can be read
before the city is there, or if it never comes. On the map a card fetches its
quarter's texts, a static file of at most 9 KB, when it opens.

## Intentionally Absent

- Cognito or any authentication provider
- API Gateway or Next.js API routes
- Lambda or another server runtime
- Application DynamoDB tables or another database
- CloudFront `/api/*` behavior
- Runtime image or card-content downloads, but for the second city's cards,
  which are static files of the same export
- Accounts, scores, progress, or any user state beyond the theme and layout
  choices
- Browser persistence other than three `localStorage` keys, all of them
  per-browser conveniences holding no card data, no identity and nothing the
  site reads back on the server. `devops-tcg-theme` holds `neon` or `sketch`,
  and is read by a pre-paint inline script and by the header toggle.
  `devops-tcg-view` holds `grid` or `deck`, and is read by the explorer after
  mount — it needs no pre-paint script because nothing that depends on the
  viewport renders until that measurement lands. `devops-city-time`, the
  city's only key, holds `day`, `dusk` or `night`. None is ever sent anywhere,
  and an unreadable or unrecognised value resolves to its own default. The
  service worker's Cache Storage is not an exception: it holds a copy of the
  public static export and nothing else — no user data, nothing written by the
  reader.
