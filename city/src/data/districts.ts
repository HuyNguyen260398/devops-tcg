export const DISTRICT_IDS = [
  "relay",
  "medina",
  "castle",
  "quay",
  "harbour",
  "village",
  "alpine",
  "aqueduct",
  "haveli",
  "world",
  "railway",
  "joseon",
  "watch",
  "cornerstone",
  "crossroads",
] as const;

export type DistrictId = (typeof DISTRICT_IDS)[number];

export interface District {
  readonly id: DistrictId;
  readonly title: string;
  readonly topic: string;
  readonly culture: string;
  // Why this culture's buildings suit the topic, in a sentence.
  readonly blurb: string;
  // Tailwind/CSS token name, e.g. "district-relay" -> var(--district-relay).
  readonly colorToken: `district-${DistrictId}`;
}

// The fifteen topics. Each is drawn in one world culture's style, but for World
// Street, Watch Corners and Crossroads, whose buildings each come from their own. Buildings are mixed across
// the city (cityGrid.ts), not grouped, but for the streets along its
// edges (Aqueduct Street, Haveli Row, World Street, Station Street and Beacon
// Street), Watch Corners at two of its corners, Cornerstone at a third, and
// Crossroads at the fourth and beside the highway.
export const districts: readonly District[] = [
  {
    id: "relay",
    title: "Relay Bazaar",
    topic: "Internet protocols",
    culture: "Persian caravan towns",
    blurb:
      "Relay posts passed messages station to station across Persia, which is what packets, proxies and DNS do.",
    colorToken: "district-relay",
  },
  {
    id: "medina",
    title: "Walled Medina",
    topic: "AWS networking",
    culture: "North African medinas",
    blurb:
      "A VPC is a walled private town: gateways are its gates, subnets its quarters, route tables its signposts.",
    colorToken: "district-medina",
  },
  {
    id: "castle",
    title: "Castle Town",
    topic: "Security",
    culture: "Japanese castle towns",
    blurb:
      "Layered gates and checkpoints are defence in depth, and a carved seal is a picture of signing and certificates.",
    colorToken: "district-castle",
  },
  {
    id: "quay",
    title: "Merchant Quay",
    topic: "Platform services",
    culture: "Dutch canal merchants",
    blurb:
      "Warehouses and hoists hold queues and caches, the land registry keeps Terraform state, and a lookout watches it all.",
    colorToken: "district-quay",
  },
  {
    id: "harbour",
    title: "Helmsman Harbour",
    topic: "Kubernetes",
    culture: "Greek island harbours",
    blurb:
      "Kubernetes is Greek for helmsman: boats, berths and a harbour master map onto pods, nodes and the cluster.",
    colorToken: "district-harbour",
  },
  {
    id: "village",
    title: "Round House Village",
    topic: "Compute",
    culture: "Fujian earthen round houses",
    blurb:
      "A round house shelters many families inside one wall, like processes in a container; a stall that opens per customer is serverless.",
    colorToken: "district-village",
  },
  {
    id: "alpine",
    title: "Alpine Refuge",
    topic: "Reliability",
    culture: "Alpine mountain villages",
    blurb:
      "Mountain villages are built to outlast avalanches, fire and winter: spare mills, rescue posts, barns set well apart.",
    colorToken: "district-alpine",
  },
  {
    id: "aqueduct",
    title: "Aqueduct Street",
    topic: "Scaling",
    culture: "Roman water towns",
    blurb:
      "Roman towns grew with their water: more arches, even pipes, cisterns close by and sluices against the flood.",
    colorToken: "district-aqueduct",
  },
  {
    id: "haveli",
    title: "Haveli Row",
    topic: "Application design",
    culture: "Rajasthani merchant towns",
    blurb:
      "In a merchant street every workshop does one job, minds its own door and depends on its neighbours, as services do.",
    colorToken: "district-haveli",
  },
  {
    id: "world",
    title: "World Street",
    topic: "Compute models",
    culture: "One building from each of four cultures",
    blurb:
      "Every town has a cinema, a school, a museum and a market, each run its own way: four ways to run the machines your code needs.",
    colorToken: "district-world",
  },
  {
    id: "railway",
    title: "Station Street",
    topic: "Deployment and release",
    culture: "Victorian railway towns",
    blurb:
      "A railway swaps engines, lines and timetables while the trains still run, which is what a good release does to your software.",
    colorToken: "district-railway",
  },
  {
    id: "joseon",
    title: "Beacon Street",
    topic: "Infrastructure and operations",
    culture: "Old Korean towns",
    blurb:
      "Old Korea built forts from written manuals, lit more beacons the worse the news, and kept records no one was punished for.",
    colorToken: "district-joseon",
  },
  {
    id: "watch",
    title: "Watch Corners",
    topic: "Security practices",
    culture: "One building from each of seven cultures",
    blurb:
      "Every town guards what it values its own way: a moat, a coded letter, a fresh lock, or one key signed out at a time.",
    colorToken: "district-watch",
  },
  {
    id: "cornerstone",
    title: "Cornerstone",
    topic: "Architecture",
    culture: "New England white churches",
    blurb:
      "A town sets its best stone at the corner. This one carries a church on six pillars, as a sound design on AWS rests on six.",
    colorToken: "district-cornerstone",
  },
  {
    id: "crossroads",
    title: "Crossroads",
    topic: "Networking and cost",
    culture: "One building from each of four cultures",
    blurb:
      "Where roads meet, messages find their way and every trip has a price: post, phone lines, a suit cut to fit, a metered pump.",
    colorToken: "district-crossroads",
  },
];

export const districtById = (id: DistrictId): District => {
  const district = districts.find((candidate) => candidate.id === id);

  if (!district) {
    throw new Error(`Unknown district: ${id}`);
  }

  return district;
};
