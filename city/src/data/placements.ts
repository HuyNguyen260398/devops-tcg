import { conceptCards, type ConceptCardData } from "@devops/concepts";
import type { Footprint, TilePoint } from "@/lib/iso";
import type { BuildingKind } from "./buildings";
import { districtById, type DistrictId } from "./districts";

export interface Placement {
  readonly conceptId: ConceptCardData["id"];
  readonly district: DistrictId;
  // Relative to the district's origin.
  readonly tile: TilePoint;
  readonly footprint: Footprint;
  readonly building: BuildingKind;
  // What the building is in the city's story, shown under the title.
  readonly landmark: string;
  readonly facing?: "left" | "right";
}

// Every building stands on a 2x2 plot inside a 3x3 cell, so there is always a
// one-tile lane around it. Plot n fills the district row by row.
export const PLOT_FOOTPRINT: Footprint = { cols: 2, rows: 2 };

const plot = (district: DistrictId, n: number): TilePoint => {
  const { plotsPerRow } = districtById(district);

  return {
    col: 1 + (n % plotsPerRow) * 3,
    row: 1 + Math.floor(n / plotsPerRow) * 3,
  };
};

type Entry = readonly [
  conceptId: string,
  building: BuildingKind,
  landmark: string,
];

const district = (id: DistrictId, entries: readonly Entry[]): Placement[] =>
  entries.map(([conceptId, building, landmark], n) => ({
    conceptId,
    district: id,
    tile: plot(id, n),
    footprint: PLOT_FOOTPRINT,
    building,
    landmark,
  }));

// Order within a district is the tour order: Previous/Next in the panel walk
// it, and the directory lists it.
export const placements: readonly Placement[] = [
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
];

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

// A placement's tile on the world grid rather than inside its district.
export const worldTile = (placement: Placement): TilePoint => {
  const { origin } = districtById(placement.district);

  return {
    col: origin.col + placement.tile.col,
    row: origin.row + placement.tile.row,
  };
};

// Every building's own address in the static export.
export const pathFor = (id: string | null): string => (id ? `/b/${id}/` : "/");

// /b/<id>/ -> id; anything else is the city with nothing open.
export const idFromPath = (path: string): string | null =>
  /^\/b\/([^/]+)\/?$/.exec(path)?.[1] ?? null;
