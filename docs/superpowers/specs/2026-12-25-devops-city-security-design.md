# DevOps City: Watch Corners

Date: 2026-12-25. Status: put to Huy on a card on 2026-12-25 with this design recommended; built while the card waits, on a branch.

## Intent

Section 7, "Security", of `docs/Core Cloud Concepts for DevOps Engineers on AWS.md` joins the city as new buildings, one commit per topic, as sections 1 to 6 did. Each building is also a new card in the TCG. It also pays a debt: Huy asked for a police station with section 4.

## Approaches

- **Seven buildings from seven cultures (recommended):** what Huy asked for with section 4: more cultures, and kinds of building people know by sight, a police station among them.
- **One old Chinese street, seven buildings:** one matching style, but the police station becomes a magistrate's office.
- **Only the four missing topics:** leaves least privilege, defense in depth and encryption to IAM Policy (#016), RBAC (#020) and TLS (#008), which each cover one tool.

## The place

All four edges have a street, so the buildings take the spare plots at two of the city's corners, where a watch would stand:

- the top corner: row 0, columns 3 back to 0, four buildings;
- the left corner: column 0 row 7, then row 8 columns 0 and 1, three buildings.

The city keeps its 13x9 cells, its roads, its desert and its centre. No other building moves. Seven parks go, and three stay on the edges: columns 11 and 12 of row 0, and column 12 of row 8.

## The district

Id `watch`, title "Watch Corners", topic "Security practices", culture "One building from each of seven cultures". Castle Town keeps "Security": certificates, sign-in and AWS access. Art lives in `city/src/art/watch/`. Its shadows, ledges and strokes come from World Street's `parts.tsx`. Civic buildings only, no people, nothing moves.

## The topics

| # | Id | Title | Building | Landmark |
|---|---|---|---|---|
| 088 | `shared-responsibility-model` | Shared Responsibility Model | tower | New York flats: their walls, your front door |
| 089 | `least-privilege` | Least Privilege | hall | London police station that signs out one key |
| 090 | `defense-in-depth` | Defense in Depth | gate | Welsh castle with a wall inside every wall |
| 091 | `encryption-at-rest-in-transit` | Encryption at Rest and in Transit | house | Shanxi bank that writes its drafts in code |
| 092 | `secrets-management` | Secrets Management | house | Lisbon locksmith who changes the locks monthly |
| 093 | `zero-trust` | Zero Trust | hall | Brazilian airport that checks you at every door |
| 094 | `multi-account-strategy` | Multi-Account Strategy | warehouse | Bergen wharf: own houses, one set of rules |

Overlaps to respect: IAM Role (#015) and IAM Policy (#016) own how a permission is written, and RBAC (#020) roles. TLS (#008) owns the handshake. Security Group (#036) and Network ACL (#037) are layers of #090, not its subject. Blast Radius (#057) owns limiting damage, which #094 uses.

## The deck

The cards join the existing `SECURITY` category, so the filter row does not grow.

## Budgets

The first load, the 3D city and the model go up by what the finished corners measure, with the reason written beside each limit. The city does not grow, but seven buildings are still drawn. On an emulated slow phone the flat map pans about 5% slower than `main`, within the noise of the test, whose floor of 30fps `main` also sits near. Each face's windows share one path to keep it there. Doing the same for the other districts was tried and changed nothing measurable, so it was left out.

It measured 8 KB for the 3D city: 243.3 KB with a limit of 244.5, of which the model is 112.2 KB with a limit of 113. The first load grew by 8.8 KB for the seven concepts and their drawings.

## Contracts

The reading budget, landmarks within 48 characters, art within 120 elements from theme tokens only, the map within 8,000 elements, 30fps panning, no new dependencies, and every commit passing on its own.

## Not in this section

The church from the section 4 request: the city draws no sacred buildings (CLAUDE.md), so it needs Huy's word first.

## Left to the builder

The exact art and the card copy within the reading budget.
