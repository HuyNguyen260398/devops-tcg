import type { Footprint, TilePoint } from "@/lib/iso";

export const DISTRICT_IDS = [
  "relay",
  "medina",
  "castle",
  "quay",
  "harbour",
  "village",
] as const;

export type DistrictId = (typeof DISTRICT_IDS)[number];

export interface District {
  readonly id: DistrictId;
  readonly title: string;
  readonly topic: string;
  readonly culture: string;
  // Why this culture's buildings suit the topic, in a sentence.
  readonly blurb: string;
  // Top corner of the district on the world grid.
  readonly origin: TilePoint;
  readonly size: Footprint;
  // How many building plots sit across one row of the district.
  readonly plotsPerRow: number;
  // Tailwind/CSS token name, e.g. "district-relay" -> var(--district-relay).
  readonly colorToken: `district-${DistrictId}`;
}

// Two bands of three districts, with a road at least two tiles wide between
// neighbours. The far end of the lower band (from col 38) is left empty for
// districts added later.
export const districts: readonly District[] = [
  {
    id: "relay",
    title: "Relay Bazaar",
    topic: "Internet protocols",
    culture: "Persian caravan towns",
    blurb:
      "Relay posts passed messages station to station across Persia, which is what packets, proxies and DNS do.",
    origin: { col: 2, row: 2 },
    size: { cols: 10, rows: 10 },
    plotsPerRow: 3,
    colorToken: "district-relay",
  },
  {
    id: "medina",
    title: "Walled Medina",
    topic: "AWS networking",
    culture: "North African medinas",
    blurb:
      "A VPC is a walled private town: gateways are its gates, subnets its quarters, route tables its signposts.",
    origin: { col: 15, row: 2 },
    size: { cols: 13, rows: 10 },
    plotsPerRow: 4,
    colorToken: "district-medina",
  },
  {
    id: "castle",
    title: "Castle Town",
    topic: "Security",
    culture: "Japanese castle towns",
    blurb:
      "Layered gates and checkpoints are defence in depth, and a carved seal is a picture of signing and certificates.",
    origin: { col: 31, row: 2 },
    size: { cols: 13, rows: 13 },
    plotsPerRow: 4,
    colorToken: "district-castle",
  },
  {
    id: "quay",
    title: "Merchant Quay",
    topic: "Platform services",
    culture: "Dutch canal merchants",
    blurb:
      "Warehouses and hoists hold queues and caches, the land registry keeps Terraform state, and a lookout watches it all.",
    origin: { col: 2, row: 18 },
    size: { cols: 10, rows: 10 },
    plotsPerRow: 3,
    colorToken: "district-quay",
  },
  {
    id: "harbour",
    title: "Helmsman Harbour",
    topic: "Kubernetes",
    culture: "Greek island harbours",
    blurb:
      "Kubernetes is Greek for helmsman: boats, berths and a harbour master map onto pods, nodes and the cluster.",
    origin: { col: 15, row: 18 },
    size: { cols: 10, rows: 7 },
    plotsPerRow: 3,
    colorToken: "district-harbour",
  },
  {
    id: "village",
    title: "Round House Village",
    topic: "Compute",
    culture: "Fujian earthen round houses",
    blurb:
      "A round house shelters many families inside one wall, like processes in a container; a stall that opens per customer is serverless.",
    origin: { col: 28, row: 18 },
    size: { cols: 7, rows: 7 },
    plotsPerRow: 2,
    colorToken: "district-village",
  },
];

export const districtById = (id: DistrictId): District => {
  const district = districts.find((candidate) => candidate.id === id);

  if (!district) {
    throw new Error(`Unknown district: ${id}`);
  }

  return district;
};
