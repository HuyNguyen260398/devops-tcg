# DevOps City: Haveli Row

Date: 2026-12-22. Status: approved by Huy on 2026-12-22 (six buildings on a new street).

## Intent

Section 3, "Application design", of `docs/Core Cloud Concepts for DevOps Engineers on AWS.md` joins the city as new buildings, one commit per topic, as sections 1 and 2 did. Both apps read the same card data and the city must place every card, so each new building is also a new card in the TCG.

## Approaches

- **A second street, along the bottom-left edge (chosen by Huy):** it mirrors Aqueduct Street on the opposite side. No existing building moves relative to another, and the Town Square is back in the exact middle of the city. The city grows by one row, and the street's neighbours share a style.
- **Mixed into today's parks:** the city stays the same size, but filling parks deals the whole city again, so most buildings move, and only 9 of the 15 parks are left.

## Stateless vs stateful

Section 3 has seven concepts. The first, "Stateless vs stateful", is already in the city as two buildings on the Merchant Quay: `aws-stateless-services` (#044, the market stalls) and `aws-stateful-services` (#045, the counting house). They already teach the general idea and refer to each other, so this design adds the other six and points to those two where it matters.

If Huy wants all seven, the extra one is `stateless-vs-stateful`, "Stateless vs Stateful", a hall: "Rest house where any room will do". It would open the street and compare the two, leaving the AWS detail to #044 and #045.

## The grid

- One more row after the others: `CELLS` is 11x9 and `ROW_LANES` is `0,2,0,2,1,1,2,0,2,0`, so a two-lane road separates the new street from the blocks. The world is 36x32 tiles. `SPAWN` stays at (18, 16), and every existing tile stays where it is.
- The new street's buildings stand on row 8 from column 1, in tour order, so no park tree stands in front of them. The row's other cells are parks.
- `STREET_DISTRICT` and `STREET_CELLS` become a list of streets, each a district and its cells. `mixDistricts` still deals only the cells that are on no street.
- The prairie dog town and the coyote den stand where the city grows, so both move further out. The desert is placed from the city's size, so some rocks and scrub move too.

A trial of this grid, with the new row left as parks, passed 677 of the city's 680 unit tests. The three failures were the two tests that state the old size and the one that keeps wildlife clear of the city.

## The district

Id `haveli`, title "Haveli Row", topic "Application design", culture "Rajasthani merchant towns": a street of workshops where each trade does one job and works with its neighbours. Art lives in `city/src/art/haveli/`: pink sandstone, carved balconies, lattice screens, block-printed cloth and brass. Everything drawn is civic or domestic.

## The topics

| # | Id | Title | Building | Landmark |
|---|---|---|---|---|
| 065 | `idempotency` | Idempotency | stall | Block printer whose second stamp changes nothing |
| 066 | `retries-backoff-jitter` | Retries with Backoff and Jitter | tower | Kite loft that waits longer after each lull |
| 067 | `circuit-breaker` | Circuit Breaker | gate | Toll gate that shuts when the bridge is out |
| 068 | `microservices-vs-monolith` | Microservices vs Monolith | house | One great house beside a lane of workshops |
| 069 | `event-driven-architecture` | Event-Driven Architecture | tower | Drum tower the whole town listens for |
| 070 | `twelve-factor-app` | 12-Factor App | hall | Pavilion with twelve doors |

Overlaps to respect: Loose Coupling (#063) owns queues and publish/subscribe, so #069 teaches designing around events and their costs. Backpressure and Throttling (#064) owns the server refusing work, so #066 and #067 teach what the caller does.

## The deck

An eighth category, `DESIGN`. The filter row is 616px wide at 1024px and 1280px in both themes. The eight chips would need 639px, so they get slightly narrower until they fit. `APPLICATION` would need 671px. "Microservices" becomes the longest title word, and the narrow-card title test decides whether the title size has to move.

## Contracts

As in the Scaling design: the reading budget, landmarks within 48 characters, art within 120 elements, the map within 8,000, 30fps panning, and every commit passing both apps' checks. Each card needs a photograph-style WebP and a sketch SVG that survive the phone crop. No new dependencies.

## Left to the builder

The exact art, the wildlife's new spots, and the card copy within the reading budget.
