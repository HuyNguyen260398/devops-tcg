# DevOps City: Crossroads

Date: 2026-12-26. Status: approved by Huy on a card on 2026-12-26 ("Four buildings from four cultures").

## Intent

Sections 8, "Networking", and 9, "Cost", of `docs/Core Cloud Concepts for DevOps Engineers on AWS.md` join the city together, one commit per topic. They are the last two sections, so the city then covers the whole document. Each building is also a new card in the TCG.

## Approaches

- **Four buildings from four cultures (chosen):** the four plots stand far apart, so they cannot read as one street, and people know these buildings by sight.
- **One matching style:** needs a street of four plots, and no edge has one left.
- **Networking only:** fits the two spare street plots, but leaves the document two topics short.

## The topics

VPC design, the third topic of section 8, is covered already by the ten AWS networking cards (#027 to #035, #038).

| # | Id | Title | Building | Landmark |
|---|---|---|---|---|
| 096 | `regions-azs-edge-locations` | Regions, AZs and Edge Locations | hall | Saigon post office: three halls, many postboxes |
| 097 | `route-53-routing-failover` | Route 53 Routing and Failover | tower | Stockholm phone tower that rings a working line |
| 098 | `cost-optimization` | Cost Optimization (FinOps) | house | Hong Kong tailor: cut to fit, every bolt tagged |
| 099 | `pay-as-you-go-trade-offs` | Pay-as-You-Go Trade-Offs | stall | Danish petrol station: pay for what you pump |

Overlaps to respect: DNS (#006) owns how a name is looked up, CDN (#002) edge caching, High Availability (#050) Multi-AZ, Disaster Recovery (#053) the four strategies, and RTO / RPO (#054) the two targets. The new cards refer to them. The routing card is named after Route 53, not DNS, so it is not mistaken for #006.

## The place

- The post office: row 8, column 12, the city's front corner. It is low, because everything near it stands behind it.
- The phone tower: row 0, column 11. It is the tallest of the four, and nothing stands behind row 0.
- The tailor and the petrol station: two parks beside the highway, row 2, columns 2 and 10.

The four cells are listed in `STREETS`, so the mix does not see them and no other building moves. Nine parks stay inside the city. No spare street plot is left.

## The district

Id `crossroads`, title "Crossroads", topic "Networking and cost", culture "One building from each of four cultures". Art lives in `city/src/art/crossroads/` and borrows shadows, ledges, strokes and window rows from Watch Corners' `parts.tsx`. No people, and nothing moves.

## The deck

The networking cards join `NETWORK` and the cost cards join `DESIGN`, beside the Well-Architected Framework (#095), which has cost as a pillar. A `COST` category would be an eleventh chip, and the filter row has room for ten at 1024px.

## Contracts

Those of `2026-12-25-devops-city-security-design.md`: the reading budget, landmarks within 48 characters, art within 120 elements from theme tokens only, the map within 8,000 elements, 30fps panning, no new dependencies, and every commit passing on its own. The download limits go up by what the finished buildings measure, with the reason beside each: 3.9 KB for the 3D city (248.6 KB, limit 249.6), of which the model is 117.5 KB (limit 118.3), and 5.2 KB for the first load.

## Left to the builder

The exact art and the card copy within the reading budget.
