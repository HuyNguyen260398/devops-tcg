# DevOps City: World Street

Date: 2026-12-23. Status: going ahead with four buildings, the option recommended to Huy. The PR is the review: nothing deploys until Huy merges it.

## Intent

Huy asked for section 4, "Compute models", of `docs/Core Cloud Concepts for DevOps Engineers on AWS.md` as new buildings, drawn from different cultures round the world, and for more types of building: school, church, market, museum, police station, movie theater. So each concept here is a public building people know by sight, and each comes from a different culture. As before, each building is also a new card in the TCG.

## Approaches

- **Four buildings, one per concept (chosen):** cinema, school, museum and market. Every building in the city teaches one concept, and section 4 has four.
- **Six buildings:** also split the container registry and the cold start out of section 4, as a police station and a church. Both are details of the four concepts, so the cards would repeat each other.
- **Scenery:** draw the other types without a concept. A building that opens nothing would break the city's one rule.

The police station and the church wait for a later section; section 7, Security, suits the police station. The city has so far drawn no sacred buildings. Huy's request for a church is a reason to revisit that rule when the church is built, and this design does not need to.

## The street

- The four free cells of row 8, columns 7 to 10, next to Haveli Row. The grid does not grow and no existing building moves. Four parks along the edge are built on; the inner blocks keep all of theirs.
- Until all four are built, the unused cells stay parks, so every commit is a whole city.

## The district

Id `world`, title "World Street", topic "Compute models", culture "Four cultures, one street". It is the first district whose buildings do not share a style, which is what Huy asked for, so its art shares only small pieces and its tokens are named for materials. Art lives in `city/src/art/world/`. Its cards join the existing `COMPUTE` category, so the deck's filter row does not change.

## The topics

| # | Id | Title | Building | Culture | Landmark |
|---|---|---|---|---|---|
| 071 | `serverless` | Serverless | hall | Cuban art deco | Cinema that lights up only when tickets sell |
| 072 | `container-orchestration` | Container Orchestration | hall | Vietnamese, French colonial era | School whose head gives each class a room |
| 073 | `immutable-infrastructure` | Immutable Infrastructure | dome | Egyptian, Cairo | Museum that swaps exhibits, never retouches them |
| 074 | `pets-vs-cattle` | Pets vs Cattle | stall | West African Sahel | Cattle market of numbers beside one named pet |

Overlaps to respect: AWS Lambda (#014) owns the function and its cold start, so #071 teaches the model across services and its limits. The Kubernetes cards own their objects, so #072 teaches what any orchestrator does and how ECS and EKS differ. Self-Healing (#056) owns health checks. #073 is about never changing a running server; #074 is about being able to lose one.

## Contracts

The reading budget, landmarks within 48 characters, art within 120 elements from theme tokens only, the map within 8,000 elements, and 30fps panning on a slow phone, which was already close to its limit: the new street is compared with `main` in interleaved runs. No people are drawn. No new dependencies.

## Left to the builder

The exact art and the card copy within the reading budget.
