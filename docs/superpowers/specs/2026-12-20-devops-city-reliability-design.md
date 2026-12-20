# DevOps City: the Reliability district

Date: 2026-12-20. Status: approved by Huy on 2026-12-20.

## Intent

Huy asked for every topic in section 1, "Reliability and resilience", of `docs/Core Cloud Concepts for DevOps Engineers on AWS.md` to join the city, one commit per building. The topics join the TCG too, so the two apps keep sharing one card list.

## Goals

- Eight new concepts, each a card in the TCG and a building in the city.
- A larger city with the Town Square still in the middle, and spare parks for topics from the document's other sections.
- Every commit passes both apps' checks on its own.

## Non-goals

- The document's other sections.
- Any change to existing cards' copy or existing buildings' art.
- Pushing. `main` deploys on push, so Huy decides when.

## Approaches

City growth:

- **One more row (9x8):** compact, but the Town Square sits off-centre and the next topics need another expansion.
- **Two more columns, one each side (11x7), chosen by Huy:** the square stays central and 11 parks remain. The world is wider, so buildings are slightly smaller when the whole city is fitted on a wide screen.

Style: an Alpine village, proposed and accepted. Its buildings are made to survive avalanches, fire and winter.

## The grid

- `CELLS` is 11x7 and `SQUARE_CELLS` starts at column 4, row 2.
- `COL_LANES` is `0,0,2,0,2,1,1,2,0,2,0,0`. `ROW_LANES` is unchanged. Blocks either side of the square become two plots wide, and the road bands keep their widths (2,2,1,1,2,2).
- The world grows from 32x24 to 36x24 tiles. `SPAWN` moves to (18, 12).
- 77 cells less the 9 of the square leave 68: 57 buildings and 11 parks at the end.
- The expansion commit has 49 buildings and 19 parks. Each topic commit turns one park into a building, in this order (column, row): (5,1), (8,3), (4,5), (8,5), (2,3), (6,1), (6,5), (2,5).
- The 11 parks that stay: (1,1), (9,1), (1,5), (9,5), (5,0), (5,6), (3,3), (7,3), (0,3), (10,3), (7,0).
- A simulation of `mixDistricts` found no two neighbouring cells sharing a district at any of the nine steps.
- `mixDistricts` deals the whole city again when a building is added, so existing buildings move. Their addresses (`/b/<id>/`) do not change.
- The neighbour test in `layout.test.ts` looks exactly three tiles away, which misses plots that stand back to back or across a two-lane road. It changes to compare cells.

## The district

- Id `alpine`, title "Alpine Refuge", topic "Reliability", culture "Alpine mountain villages". It arrives with the first topic, so no commit shows an empty district.
- It gets a `--district-alpine` colour and its own art tokens: pale stone, dark larch timber, slate, snow and lamp glow.
- Art lives in `city/src/art/alpine/`, built from the existing kit, with shared pieces in `parts.tsx`. The style is stone ground floors, dark timber above, and wide low roofs weighted with stones.
- All buildings are civic or domestic. Chapels are not drawn.

## The eight topics, one commit each

| # | Id | Title | Building | Landmark | What the card must get across |
|---|---|---|---|---|---|
| 050 | `high-availability` | High Availability | tower | Watch-house whose lamp never goes out | Uptime as a percentage, with a short failover allowed; Multi-AZ RDS, ALB and Auto Scaling across AZs |
| 051 | `fault-tolerance` | Fault Tolerance | warehouse | Granary that stands if a stilt fails | No visible impact when a part fails, which is stronger than HA; S3, DynamoDB, Aurora's six copies in three AZs |
| 052 | `redundancy` | Redundancy | house | Twin watermills sharing one job | Duplicates remove single points of failure, but only if they do not share a dependency |
| 053 | `disaster-recovery` | Disaster Recovery | hall | Mountain rescue station | Backup & Restore, Pilot Light, Warm Standby, Active/Active, from cheapest to fastest; untested recovery is not a plan |
| 054 | `rto-rpo` | RTO / RPO | tower | Clock tower with two dials | RTO is time down, RPO is data lost; the two are independent and choose the DR strategy |
| 055 | `graceful-degradation` | Graceful Degradation | house | Inn serving a short menu by lantern | A reduced experience instead of a crash: timeouts, circuit breakers, cached fallbacks |
| 056 | `self-healing` | Self-Healing | house | Roof-mender's workshop | Detect and replace automatically; ASG and ECS; it hides a recurring fault unless someone looks |
| 057 | `blast-radius` | Blast Radius | warehouse | Barns set apart so fire can't spread | Limit how far a failure reaches: accounts, cells, AZ isolation |

Each commit contains:

1. The card, inside the existing reading budget, checked for accuracy against AWS documentation where it names a service.
2. A colour illustration (an SVG scene drawn in the repo and rendered to a 2400x1350 WebP) and a `*-sketch.svg`, both surviving the documented crops, plus the `ATTRIBUTION.md` entry.
3. The placement, the cell and the building art (at most 120 elements, with small parts in `.detail`).
4. Updated counts, content contracts, and unit and e2e tables in both apps, and the counts in `CLAUDE.md` and `city/README.md`.

## A sixth category

The cards use a new type, `RELIABILITY`, because filing them under `PLATFORM` would hide them among NGINX and Kafka. The deck's filter row hides its scrollbar, so a chip past the edge would be invisible. The first topic commit measures the row and widens the header's search column if needed, checking at 1024px and 1280px.

## Contracts

- All existing layout, road, traffic, lamp and tree tests hold on the new grid.
- The map stays under 8,000 elements, and panning holds 30fps on the throttled phone.
- Each commit passes format, lint, typecheck, unit tests and build in every package it touches, and both e2e suites. New artwork and buildings are also checked by eye: the card at 320px and about 480px in both themes, and the building on the map.

## My calls, open to correction

- The district name and colour, card numbers 050 to 057 in the document's order, and the `RELIABILITY` category.
- Which parks become buildings, and in what order.
- Nine feature commits in all: the expansion, then eight topics. This design and its plan are committed separately.
