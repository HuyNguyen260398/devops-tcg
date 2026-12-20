# DevOps City: Aqueduct Street

Date: 2026-12-20. Status: approved by Huy on 2026-12-20.

## Intent

Section 2, "Scaling and performance", of `docs/Core Cloud Concepts for DevOps Engineers on AWS.md` joins the city and the TCG, one commit per topic, as section 1 did. Huy asked for the new buildings to stand in the top right of the city.

## Approaches

- **A new street along the top-right edge (chosen by Huy):** one more row of 11 plots. Existing buildings keep their places relative to each other. The Town Square ends up one row off-centre, and the street's neighbours share a style.
- **Fit them into the current city:** same size and still mixed, but existing buildings have to move out, some new ones land below the top right, and only four parks remain.

## The grid

- The screen's top-right edge is grid row 0, so the new row goes in front of the others and every existing row moves down by one. `CELLS` is 11x8, and the square starts at column 4, row 3.
- `ROW_LANES` is `0,2,0,2,1,1,2,0,0`: the street stands between the ring avenue and a new two-lane road. The world is 36x28 tiles and `SPAWN` is (18, 16).
- `STREET_CELLS` are columns 3 to 9 of row 0, in tour order. The other four cells of the row are parks, so the city has 15.
- The street's district is placed on those cells. Every other district is still dealt by `mixDistricts` over the same cells in the same order, so no existing building changes neighbours, now or as the street fills.
- The rule that neighbours differ in style still holds for every mixed cell. The street is the one exception.

## The district

Id `aqueduct`, title "Aqueduct Street", topic "Scaling", culture "Roman water towns": moving water stands for moving traffic. Art lives in `city/src/art/aqueduct/`: travertine, terracotta tiles, brick, bronze, linen awnings and water. Everything drawn is civic or domestic.

## The topics

| # | Id | Title | Building | Landmark |
|---|---|---|---|---|
| 058 | `scalability` | Scalability | gate | Aqueduct with room for more arches |
| 059 | `vertical-vs-horizontal-scaling` | Vertical vs Horizontal Scaling | tower | One tall block beside a row of small ones |
| 060 | `elasticity` | Elasticity | hall | Theatre awning that stretches with the crowd |
| 061 | `load-balancing` | Load Balancing | tower | Water tower feeding three pipes evenly |
| 062 | `caching` | Caching | stall | Street cistern that saves the walk to the spring |
| 063 | `loose-coupling` | Loose Coupling | warehouse | Jar depot between the potter and the ship |
| 064 | `backpressure-throttling` | Backpressure and Throttling | gate | Sluice gate holding back the flood |

Several of these sit beside cards that already exist (ALB, NLB, Redis, CDN, Kafka, Lambda Throttle). The new cards teach the idea and point to those for the product.

## The deck

A seventh category, `SCALING`. The filter row is full at 1024px, so its chips get slightly narrower until the row fits there in both themes. The longest title word is "Backpressure", and the narrow-card title test decides whether the title size has to move.

## Contracts

As in the Reliability design: the reading budget, art within 120 elements, the map within 8,000, 30fps panning, and every commit passing both apps' checks.
