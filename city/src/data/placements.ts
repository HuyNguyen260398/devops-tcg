import { conceptCards, type ConceptCardData } from "@devops/concepts";
import type { Footprint, TilePoint } from "@/lib/iso";
import type { BuildingKind } from "./buildings";
import { MIXED_CELLS, mixDistricts, plotOf, STREETS } from "./cityGrid";
import { DISTRICT_IDS, type DistrictId } from "./districts";

export interface Placement {
  readonly conceptId: ConceptCardData["id"];
  // The building's topic. It no longer decides where the building stands.
  readonly district: DistrictId;
  // The plot's top corner on the world grid.
  readonly tile: TilePoint;
  readonly footprint: Footprint;
  readonly building: BuildingKind;
  // What the building is in the city's story, shown under the title.
  readonly landmark: string;
  readonly facing?: "left" | "right";
}

// Every building stands on a 2x2 plot inside a 3x3 cell (data/cityGrid.ts).
export const PLOT_FOOTPRINT: Footprint = { cols: 2, rows: 2 };

type Entry = readonly [
  conceptId: string,
  building: BuildingKind,
  landmark: string,
];

interface Listed {
  readonly conceptId: string;
  readonly district: DistrictId;
  readonly building: BuildingKind;
  readonly landmark: string;
}

const district = (id: DistrictId, entries: readonly Entry[]): Listed[] =>
  entries.map(([conceptId, building, landmark]) => ({
    conceptId,
    district: id,
    building,
    landmark,
  }));

// Order within a district is the tour order: Previous/Next in the panel walk
// it, and the directory lists it.
const listed: readonly Listed[] = [
  ...district("relay", [
    ["dns", "tower", "Scribe's directory house"],
    ["proxy", "house", "Relay post where couriers swap"],
    ["reverse-proxy", "gate", "Caravanserai gatehouse"],
    ["cdn", "stall", "Roadside depots stocked from the main store"],
    ["osi-model", "tower", "Seven-storey wind-catcher tower"],
    ["tcp", "hall", "Registered courier office"],
    ["udp", "stall", "Town crier's platform"],
    ["grpc", "dome", "Translator's booth with a fixed phrasebook"],
  ]),
  ...district("medina", [
    ["aws-vpc", "gate", "The medina wall's founding plaque"],
    ["aws-cidr", "house", "Surveyor's house with the plot map"],
    ["aws-subnet", "gate", "Quarter gatehouse"],
    ["aws-route-table", "tower", "Signpost tower at the crossroads"],
    ["aws-internet-gateway", "gate", "Great main gate"],
    ["aws-nat-gateway", "gate", "Side gate that lets residents out"],
    ["aws-vpc-endpoint", "hall", "Private covered passage to a neighbour"],
    ["aws-transit-gateway", "dome", "Caravan hub linking the medinas"],
    ["aws-alb", "house", "Riad host who seats guests by request"],
    ["aws-nlb", "hall", "Porters' lodge at the gate"],
  ]),
  ...district("castle", [
    ["ssl", "house", "The old sealed-letter office"],
    ["tls", "house", "The new sealed-letter office"],
    ["public-ca", "tower", "The lord's seal office"],
    ["private-ca", "house", "The house steward's seal office"],
    ["ssh", "gate", "Locked side door and its key-holder"],
    ["jwt", "stall", "Travel-pass stamping booth"],
    ["oidc", "hall", "Checkpoint house, identity wing"],
    ["saml", "hall", "Checkpoint house, assertion wing"],
    ["sso", "hall", "Checkpoint house, single pass wing"],
    ["aws-iam-role", "house", "Office of appointments"],
    ["aws-iam-policy", "warehouse", "Rulebook archive"],
    ["rbac", "hall", "Guild hall with rank banners"],
    ["aws-security-group", "gate", "Guard post at each house door"],
    ["aws-network-acl", "gate", "Moat bridge checkpoint for the ward"],
  ]),
  ...district("quay", [
    ["nginx", "hall", "Quay-front trading house"],
    ["kafka", "warehouse", "Canal warehouse with a crate conveyor"],
    ["redis", "house", "Corner shop with everything to hand"],
    ["redis-cluster", "house", "Row of linked corner shops"],
    ["terraform-state", "hall", "Land registry office"],
    ["prometheus", "tower", "Windmill lookout"],
    ["prometheus-federation", "tower", "Central lookout gathering the others"],
    ["aws-stateless-services", "stall", "Market stalls anyone can staff"],
    ["aws-stateful-services", "warehouse", "Vault-backed counting house"],
  ]),
  ...district("harbour", [
    ["kubernetes-cluster", "tower", "Harbour master's house"],
    ["kubernetes-node", "hall", "Quay berth"],
    ["kubernetes-pod", "boat", "Boat at a berth"],
    [
      "kubernetes-replicaset",
      "warehouse",
      "Boatyard that keeps N boats afloat",
    ],
    ["kubernetes-deployment", "house", "Shipwright's office"],
  ]),
  ...district("village", [
    ["container", "roundhouse", "Round earthen house"],
    ["aws-lambda", "stall", "Pop-up stall"],
    ["lambda-throttle", "gate", "Queue gate in front of the stalls"],
  ]),
  ...district("alpine", [
    ["high-availability", "tower", "Watch-house whose lamp never goes out"],
    ["fault-tolerance", "warehouse", "Granary that stands if a stilt fails"],
    ["redundancy", "house", "Twin watermills sharing one job"],
    ["disaster-recovery", "hall", "Mountain rescue station"],
    ["rto-rpo", "tower", "Clock tower with two dials"],
    ["graceful-degradation", "house", "Inn serving a short menu by lantern"],
    ["self-healing", "house", "Roof-mender's workshop"],
    ["blast-radius", "warehouse", "Barns set apart so fire can't spread"],
  ]),
  ...district("aqueduct", [
    ["scalability", "gate", "Aqueduct with room for more arches"],
    [
      "vertical-vs-horizontal-scaling",
      "tower",
      "One tall block beside a row of small ones",
    ],
    ["elasticity", "hall", "Theatre awning that stretches with the crowd"],
    ["load-balancing", "tower", "Water tower feeding three pipes evenly"],
    ["caching", "stall", "Street cistern that saves the walk to the spring"],
    [
      "loose-coupling",
      "warehouse",
      "Jar depot between the potter and the ship",
    ],
    ["backpressure-throttling", "gate", "Sluice gate holding back the flood"],
  ]),
  ...district("haveli", [
    [
      "idempotency",
      "stall",
      "Block printer whose second stamp changes nothing",
    ],
    [
      "retries-backoff-jitter",
      "tower",
      "Kite loft that waits longer after each lull",
    ],
    ["circuit-breaker", "gate", "Toll gate that shuts when the bridge is out"],
    [
      "microservices-vs-monolith",
      "house",
      "One great house beside a lane of workshops",
    ],
    [
      "event-driven-architecture",
      "tower",
      "Drum tower the whole town listens for",
    ],
    ["twelve-factor-app", "hall", "Pavilion with twelve doors"],
  ]),
  ...district("world", [
    ["serverless", "hall", "Cinema that lights up only when tickets sell"],
    [
      "container-orchestration",
      "hall",
      "School whose head gives each class a room",
    ],
    [
      "immutable-infrastructure",
      "dome",
      "Museum that swaps exhibits, never retouches them",
    ],
    [
      "pets-vs-cattle",
      "stall",
      "Cattle market of numbers beside one named pet",
    ],
  ]),
  ...district("railway", [
    [
      "zero-downtime-deployment",
      "hall",
      "Station rebuilt while the trains keep running",
    ],
    [
      "graceful-shutdown",
      "warehouse",
      "Tram shed that lets the last riders off first",
    ],
    [
      "deployment-strategies",
      "tower",
      "Signal box moving trains to the new line",
    ],
    ["feature-flags", "gate", "Signal bridge with a lever for every arm"],
    ["rollback-strategy", "roundhouse", "Turntable that sends an engine back"],
    ["ci-cd", "warehouse", "Engine works with a test at every stage"],
    ["gitops", "house", "Timetable office the whole yard is set by"],
  ]),
  ...district("joseon", [
    [
      "infrastructure-as-code",
      "gate",
      "Fortress gate rebuilt from its written manual",
    ],
    ["observability", "tower", "Star tower read by three kinds of instrument"],
    [
      "slo-error-budget",
      "hall",
      "Water clock that shows how much is left to spill",
    ],
    [
      "monitoring-vs-alerting",
      "tower",
      "Five beacons, and fire only when it matters",
    ],
    [
      "incident-management",
      "hall",
      "Archive that records what happened, not who",
    ],
    [
      "chaos-engineering",
      "warehouse",
      "Rocket-cart yard that tests its own wall",
    ],
  ]),
  ...district("watch", [
    [
      "shared-responsibility-model",
      "tower",
      "New York flats: their walls, your front door",
    ],
    ["least-privilege", "hall", "London police station that signs out one key"],
    ["defense-in-depth", "gate", "Welsh castle with a wall inside every wall"],
    [
      "encryption-at-rest-in-transit",
      "house",
      "Shanxi bank that writes its drafts in code",
    ],
    [
      "secrets-management",
      "house",
      "Lisbon locksmith who changes the locks monthly",
    ],
    ["zero-trust", "hall", "Brazilian airport that checks you at every door"],
    [
      "multi-account-strategy",
      "warehouse",
      "Bergen wharf: own houses, one set of rules",
    ],
  ]),
  ...district("cornerstone", [
    [
      "well-architected-framework",
      "hall",
      "New England church on six equal pillars",
    ],
  ]),
  ...district("crossroads", [
    [
      "regions-azs-edge-locations",
      "hall",
      "Saigon post office: three halls, many postboxes",
    ],
    [
      "route-53-routing-failover",
      "tower",
      "Stockholm phone tower that rings a working line",
    ],
    [
      "cost-optimization",
      "house",
      "Hong Kong tailor: cut to fit, every bolt tagged",
    ],
    [
      "pay-as-you-go-trade-offs",
      "stall",
      "Danish petrol station: pay for what you pump",
    ],
  ]),
];

// The styles are mixed across the city grid: each building cell takes a
// district (cityGrid.ts), and that district's next building in tour order.
// Each street's own district takes that street, in the same order.
const mixed = (): Placement[] => {
  const queues = new Map<DistrictId, Listed[]>(
    DISTRICT_IDS.map((id) => [id, listed.filter((l) => l.district === id)]),
  );
  const order = mixDistricts(
    DISTRICT_IDS.filter((id) => !STREETS.some((s) => s.district === id)).map(
      (id) => [id, queues.get(id)!.length] as const,
    ),
  );
  const cellOf = new Map<string, TilePoint>();
  order.forEach((id, i) => {
    const next = queues.get(id)!.shift()!;
    cellOf.set(next.conceptId, MIXED_CELLS[i]);
  });
  STREETS.forEach(({ district: id, cells }) =>
    queues.get(id)!.forEach(({ conceptId }, i) => {
      cellOf.set(conceptId, cells[i]);
    }),
  );
  // Listed order, so placementsIn() still walks each district's tour.
  return listed.map((entry) => ({
    ...entry,
    tile: plotOf(cellOf.get(entry.conceptId)!),
    footprint: PLOT_FOOTPRINT,
  }));
};

export const placements: readonly Placement[] = mixed();

const conceptById = new Map<string, ConceptCardData>(
  conceptCards.map((card) => [card.id, card]),
);

export const conceptFor = (placement: Placement): ConceptCardData => {
  const concept = conceptById.get(placement.conceptId);

  if (!concept) {
    throw new Error(`Placed an unknown concept: ${placement.conceptId}`);
  }

  return concept;
};

export const placementFor = (conceptId: string): Placement | undefined =>
  placements.find((placement) => placement.conceptId === conceptId);

export const placementsIn = (id: DistrictId): readonly Placement[] =>
  placements.filter((placement) => placement.district === id);

// A placement's tile on the world grid.
export const worldTile = (placement: Placement): TilePoint => placement.tile;

// Every building's own address in the static export.
export const pathFor = (id: string | null): string => (id ? `/b/${id}/` : "/");

// /b/<id>/ -> id; anything else is the city with nothing open.
export const idFromPath = (path: string): string | null =>
  /^\/b\/([^/]+)\/?$/.exec(path)?.[1] ?? null;
