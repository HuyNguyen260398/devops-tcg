# DevOps City: Beacon Street

Date: 2026-12-25. Status: approved by Huy on 2026-12-25 (old Korea, six buildings, a new top-left street).

## Intent

Section 6, "Infrastructure and operations", of `docs/Core Cloud Concepts for DevOps Engineers on AWS.md` joins the city as new buildings, one commit per topic, as sections 1 to 5 did. Each building is also a new card in the TCG.

## Approaches

- **Old Korea, six buildings, on a new edge (chosen by Huy):** the topics already have buildings there. Beacons were lit one to five high by how bad the news was, a fortress was rebuilt from its written manual, and court historians kept a record nobody could punish them for.
- **Six buildings from six cultures:** more variety, but it repeats World Street.
- **Four buildings:** leaves Infrastructure as Code and observability to Terraform State (#023) and Prometheus (#025), which each cover one tool.

## The street

- One more column, before the others: `CELLS` is 13x9 and `COL_LANES` opens with a cell and a two-lane road. The world is 44x32 tiles. The street is column 0, rows 1 to 6, in tour order. Row 7 and both corners are parks.
- Every existing building keeps its neighbours and moves four tiles along with the whole grid. The Town Square is back in the middle, with `SPAWN` at (22, 16).
- The desert follows the city's size, so its rocks are dealt again, and habitats move clear of them.

## The district

Id `joseon`, title "Beacon Street", topic "Infrastructure and operations", culture "Old Korean towns". Art lives in `city/src/art/joseon/`: granite, red timber posts, white plaster, green and red eaves, dark tile roofs whose corners lift. Civic buildings only. No people are drawn, and nothing moves.

## The topics

| # | Id | Title | Building | Landmark |
|---|---|---|---|---|
| 082 | `infrastructure-as-code` | Infrastructure as Code | gate | Fortress gate rebuilt from its written manual |
| 083 | `observability` | Observability | tower | Star tower read by three kinds of instrument |
| 084 | `slo-error-budget` | SLOs and Error Budgets | hall | Water clock that shows how much is left to spill |
| 085 | `monitoring-vs-alerting` | Monitoring vs Alerting | tower | Five beacons, and fire only when it matters |
| 086 | `incident-management` | Incident Management | hall | Archive that records what happened, not who |
| 087 | `chaos-engineering` | Chaos Engineering | warehouse | Rocket-cart yard that tests its own wall |

Overlaps to respect: Terraform State (#023) owns state, locks and moved blocks. Prometheus (#025) owns scraping and rules. GitOps (#081) owns the reconciling agent. RTO and RPO (#054) are recovery targets, not service levels. Fault Tolerance (#051) and Blast Radius (#057) are what #087 tests and limits.

## The deck

A tenth category, `OPS`. The filter row is at its width limit, so it is measured again at 1024px and 1280px in both themes and with the wider font CI falls back to.

## The flat map's speed

Station Street left the flat map near its 30fps floor on a slow phone, so this street pays for itself first. Two causes were found by taking things off the page and timing the main thread:

- Every building carries an invisible plot shape that catches taps in its gaps. Those 81 shapes cost about a third of the browser's layering step. Zoomed far out they go, and a tap on the ground opens the building whose plot it lands on.
- The desert is 1,600 elements, near 500 of them single shrubs and stones. Neighbouring ones share a path, as do a rock's walls of one colour. The 3D model still gets them one by one.

## The 3D budget

The 3D city stands at about 226 of its 227 KB and the model at 94.8 of 96. Six buildings need about 1 KB each, so the limits go up by what the finished street measures. It measured 9 KB in all: the 3D city is 235.0 KB with a limit of 236, the model 103.9 KB with a limit of 105, and the first load grew by 7.3 KB for the six concepts and their drawings.

## Contracts

The reading budget, landmarks within 48 characters, art within 120 elements from theme tokens only, the map within 8,000 elements, 30fps panning, no new dependencies, and every commit passing on its own.

## Left to the builder

The exact art and the card copy within the reading budget.
