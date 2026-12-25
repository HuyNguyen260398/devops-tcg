# DevOps City: Station Street

Date: 2026-12-25. Status: approved by Huy on 2026-12-25 (seven buildings on a railway street).

## Intent

Section 5, "Deployment and release", of `docs/Core Cloud Concepts for DevOps Engineers on AWS.md` joins the city as new buildings, one commit per topic, as sections 1 to 4 did. Each building is also a new card in the TCG.

## Approaches

- **A railway street, seven buildings, on a new edge (chosen by Huy):** one Victorian railway town. A railway already has the ideas: a turntable is a rollback, a signal box shifts traffic, a timetable is the source of truth.
- **Seven buildings from seven cultures:** the same street mixed like World Street. More variety, but the shared railway story is lost.
- **Five buildings, no new street:** leaves out deployment strategies and rollback, which the Kubernetes Deployment building (#043) partly covers, and uses up the free edge plots.

## The street

- One more column: `CELLS` is 12x9 and `COL_LANES` gains a two-lane road and a cell. The world is 40x32 tiles. The street is column 11, rows 1 to 7, in tour order; its two corners stay parks, as do its cells until they are built on.
- No existing building moves. The Town Square and `SPAWN` keep their tiles, so the square is two tiles off the middle until a street is added along the opposite, top-left edge. Section 6 can take that one.
- The highway crosses the new column on the street it already uses. Two wildlife habitats move further out.

## The district

Id `railway`, title "Station Street", topic "Deployment and release", culture "Victorian railway towns". Art lives in `city/src/art/railway/`: red brick with cream bands, slate, green ironwork, tracks and small engines. No people are drawn, and nothing moves.

## The topics

| # | Id | Title | Building | Landmark |
|---|---|---|---|---|
| 075 | `zero-downtime-deployment` | Zero-Downtime Deployment | hall | Station rebuilt while the trains keep running |
| 076 | `graceful-shutdown` | Graceful Shutdown | warehouse | Tram shed that lets the last riders off first |
| 077 | `deployment-strategies` | Deployment Strategies | tower | Signal box moving trains to the new line |
| 078 | `feature-flags` | Feature Flags | gate | Signal bridge with a lever for every arm |
| 079 | `rollback-strategy` | Rollback Strategy | roundhouse | Turntable that sends an engine back |
| 080 | `ci-cd` | CI/CD | warehouse | Engine works with a test at every stage |
| 081 | `gitops` | GitOps | house | Timetable office the whole yard is set by |

Overlaps to respect: Kubernetes Deployment (#043) owns ReplicaSets and revisions. 12-Factor App (#070) mentions SIGTERM; #076 owns the whole sequence. Immutable Infrastructure (#073) owns replacing servers from an image. #075 is the goal and what it needs, #077 is the ways to get there.

## The deck

A ninth category, `RELEASE`. The filter row was already at its width limit, so the chips and the column they stand in are measured again at 1024px and 1280px in both themes, and with the wider font CI falls back to.

## The 3D budget

The 3D city stands at about 219 of its 220 KB, and the model at 87.7 of 90. Seven buildings need roughly 1 KB each. Two tighter packings were tried on the built street. Guessing each quad's last corner from the other three saves under 2 KB. Positions in 1/256 of a tile save 5 KB but lose the 1/512 steps that keep a door in front of its wall. Neither is worth it, so the limits go to 227 KB and 96 KB.

## Contracts

The reading budget, landmarks within 48 characters, art within 120 elements from theme tokens only, the map within 8,000 elements, 30fps panning, no new dependencies, and every commit passing on its own.

## Left to the builder

The exact art and the card copy within the reading budget.
