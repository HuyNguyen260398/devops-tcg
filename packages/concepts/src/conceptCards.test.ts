import { describe, expect, it } from "vitest";
import type { ConceptCardData } from "./types";
import { conceptCards } from "./conceptCards";

const expectedCards = [
  ["proxy", "#001", "Proxy", "/images/proxy-thumbnail.webp"],
  ["cdn", "#002", "CDN", "/images/cdn-thumbnail.webp"],
  ["nginx", "#003", "NGINX", "/images/nginx-thumbnail.webp"],
  [
    "reverse-proxy",
    "#004",
    "Reverse Proxy",
    "/images/reverse-proxy-thumbnail.webp",
  ],
  ["osi-model", "#005", "OSI Model", "/images/osi-model-thumbnail.webp"],
  ["dns", "#006", "DNS", "/images/dns-thumbnail.webp"],
  ["ssl", "#007", "SSL", "/images/ssl-thumbnail.webp"],
  ["tls", "#008", "TLS", "/images/tls-thumbnail.webp"],
  ["ssh", "#009", "SSH", "/images/ssh-thumbnail.webp"],
  [
    "lambda-throttle",
    "#010",
    "Lambda Throttle",
    "/images/lambda-throttle-thumbnail.webp",
  ],
  ["public-ca", "#011", "Public CA", "/images/public-ca-thumbnail.webp"],
  ["private-ca", "#012", "Private CA", "/images/private-ca-thumbnail.webp"],
  ["jwt", "#013", "JWT", "/images/jwt-thumbnail.webp"],
  ["aws-lambda", "#014", "AWS Lambda", "/images/aws-lambda-thumbnail.webp"],
  [
    "aws-iam-role",
    "#015",
    "AWS IAM Role",
    "/images/aws-iam-role-thumbnail.webp",
  ],
  [
    "aws-iam-policy",
    "#016",
    "AWS IAM Policy",
    "/images/aws-iam-policy-thumbnail.webp",
  ],
  ["oidc", "#017", "OIDC", "/images/oidc-thumbnail.webp"],
  ["kafka", "#018", "Kafka", "/images/kafka-thumbnail.webp"],
  ["redis", "#019", "Redis", "/images/redis-thumbnail.webp"],
  ["rbac", "#020", "RBAC", "/images/rbac-thumbnail.webp"],
  [
    "redis-cluster",
    "#021",
    "Redis Cluster",
    "/images/redis-cluster-thumbnail.webp",
  ],
  ["container", "#022", "Container", "/images/container-thumbnail.webp"],
  [
    "terraform-state",
    "#023",
    "Terraform State",
    "/images/terraform-state-thumbnail.webp",
  ],
  [
    "kubernetes-pod",
    "#024",
    "Kubernetes Pod",
    "/images/kubernetes-pod-thumbnail.webp",
  ],
  ["prometheus", "#025", "Prometheus", "/images/prometheus-thumbnail.webp"],
  [
    "prometheus-federation",
    "#026",
    "Prometheus Federation",
    "/images/prometheus-federation-thumbnail.webp",
  ],
  ["aws-alb", "#027", "AWS ALB", "/images/aws-alb-thumbnail.webp"],
  ["aws-nlb", "#028", "AWS NLB", "/images/aws-nlb-thumbnail.webp"],
  ["aws-vpc", "#029", "AWS VPC", "/images/aws-vpc-thumbnail.webp"],
  ["aws-subnet", "#030", "AWS Subnet", "/images/aws-subnet-thumbnail.webp"],
  ["aws-cidr", "#031", "AWS CIDR", "/images/aws-cidr-thumbnail.webp"],
  [
    "aws-route-table",
    "#032",
    "AWS Route Table",
    "/images/aws-route-table-thumbnail.webp",
  ],
  [
    "aws-nat-gateway",
    "#033",
    "AWS NAT Gateway",
    "/images/aws-nat-gateway-thumbnail.webp",
  ],
  [
    "aws-internet-gateway",
    "#034",
    "AWS Internet Gateway",
    "/images/aws-internet-gateway-thumbnail.webp",
  ],
  [
    "aws-transit-gateway",
    "#035",
    "AWS Transit Gateway",
    "/images/aws-transit-gateway-thumbnail.webp",
  ],
  [
    "aws-security-group",
    "#036",
    "AWS Security Group",
    "/images/aws-security-group-thumbnail.webp",
  ],
  [
    "aws-network-acl",
    "#037",
    "AWS Network ACL",
    "/images/aws-network-acl-thumbnail.webp",
  ],
  [
    "aws-vpc-endpoint",
    "#038",
    "AWS VPC Endpoint",
    "/images/aws-vpc-endpoint-thumbnail.webp",
  ],
  ["tcp", "#039", "TCP", "/images/tcp-thumbnail.webp"],
  ["udp", "#040", "UDP", "/images/udp-thumbnail.webp"],
  [
    "kubernetes-node",
    "#041",
    "Kubernetes Node",
    "/images/kubernetes-node-thumbnail.webp",
  ],
  [
    "kubernetes-cluster",
    "#042",
    "Kubernetes Cluster",
    "/images/kubernetes-cluster-thumbnail.webp",
  ],
  [
    "kubernetes-deployment",
    "#043",
    "Kubernetes Deployment",
    "/images/kubernetes-deployment-thumbnail.webp",
  ],
  [
    "aws-stateless-services",
    "#044",
    "AWS Stateless Services",
    "/images/aws-stateless-services-thumbnail.webp",
  ],
  [
    "aws-stateful-services",
    "#045",
    "AWS Stateful Services",
    "/images/aws-stateful-services-thumbnail.webp",
  ],
  [
    "kubernetes-replicaset",
    "#046",
    "Kubernetes ReplicaSet",
    "/images/kubernetes-replicaset-thumbnail.webp",
  ],
  ["saml", "#047", "SAML", "/images/saml-thumbnail.webp"],
  ["grpc", "#048", "gRPC", "/images/grpc-thumbnail.webp"],
  ["sso", "#049", "SSO", "/images/sso-thumbnail.webp"],
  [
    "high-availability",
    "#050",
    "High Availability",
    "/images/high-availability-thumbnail.webp",
  ],
  [
    "fault-tolerance",
    "#051",
    "Fault Tolerance",
    "/images/fault-tolerance-thumbnail.webp",
  ],
  ["redundancy", "#052", "Redundancy", "/images/redundancy-thumbnail.webp"],
  [
    "disaster-recovery",
    "#053",
    "Disaster Recovery",
    "/images/disaster-recovery-thumbnail.webp",
  ],
  ["rto-rpo", "#054", "RTO / RPO", "/images/rto-rpo-thumbnail.webp"],
  [
    "graceful-degradation",
    "#055",
    "Graceful Degradation",
    "/images/graceful-degradation-thumbnail.webp",
  ],
  [
    "self-healing",
    "#056",
    "Self-Healing",
    "/images/self-healing-thumbnail.webp",
  ],
  [
    "blast-radius",
    "#057",
    "Blast Radius",
    "/images/blast-radius-thumbnail.webp",
  ],
  ["scalability", "#058", "Scalability", "/images/scalability-thumbnail.webp"],
  [
    "vertical-vs-horizontal-scaling",
    "#059",
    "Vertical vs Horizontal Scaling",
    "/images/vertical-vs-horizontal-scaling-thumbnail.webp",
  ],
  ["elasticity", "#060", "Elasticity", "/images/elasticity-thumbnail.webp"],
  [
    "load-balancing",
    "#061",
    "Load Balancing",
    "/images/load-balancing-thumbnail.webp",
  ],
  ["caching", "#062", "Caching", "/images/caching-thumbnail.webp"],
  [
    "loose-coupling",
    "#063",
    "Loose Coupling",
    "/images/loose-coupling-thumbnail.webp",
  ],
  [
    "backpressure-throttling",
    "#064",
    "Backpressure and Throttling",
    "/images/backpressure-throttling-thumbnail.webp",
  ],
  ["idempotency", "#065", "Idempotency", "/images/idempotency-thumbnail.webp"],
  [
    "retries-backoff-jitter",
    "#066",
    "Retries with Backoff and Jitter",
    "/images/retries-backoff-jitter-thumbnail.webp",
  ],
  [
    "circuit-breaker",
    "#067",
    "Circuit Breaker",
    "/images/circuit-breaker-thumbnail.webp",
  ],
  [
    "microservices-vs-monolith",
    "#068",
    "Microservices vs Monolith",
    "/images/microservices-vs-monolith-thumbnail.webp",
  ],
  [
    "event-driven-architecture",
    "#069",
    "Event-Driven Architecture",
    "/images/event-driven-architecture-thumbnail.webp",
  ],
  [
    "twelve-factor-app",
    "#070",
    "12-Factor App",
    "/images/twelve-factor-app-thumbnail.webp",
  ],
  ["serverless", "#071", "Serverless", "/images/serverless-thumbnail.webp"],
  [
    "container-orchestration",
    "#072",
    "Container Orchestration",
    "/images/container-orchestration-thumbnail.webp",
  ],
  [
    "immutable-infrastructure",
    "#073",
    "Immutable Infrastructure",
    "/images/immutable-infrastructure-thumbnail.webp",
  ],
  [
    "pets-vs-cattle",
    "#074",
    "Pets vs Cattle",
    "/images/pets-vs-cattle-thumbnail.webp",
  ],
  [
    "zero-downtime-deployment",
    "#075",
    "Zero-Downtime Deployment",
    "/images/zero-downtime-deployment-thumbnail.webp",
  ],
  [
    "graceful-shutdown",
    "#076",
    "Graceful Shutdown",
    "/images/graceful-shutdown-thumbnail.webp",
  ],
  [
    "deployment-strategies",
    "#077",
    "Deployment Strategies",
    "/images/deployment-strategies-thumbnail.webp",
  ],
  [
    "feature-flags",
    "#078",
    "Feature Flags",
    "/images/feature-flags-thumbnail.webp",
  ],
  [
    "rollback-strategy",
    "#079",
    "Rollback Strategy",
    "/images/rollback-strategy-thumbnail.webp",
  ],
  ["ci-cd", "#080", "CI/CD", "/images/ci-cd-thumbnail.webp"],
  ["gitops", "#081", "GitOps", "/images/gitops-thumbnail.webp"],
  [
    "infrastructure-as-code",
    "#082",
    "Infrastructure as Code",
    "/images/infrastructure-as-code-thumbnail.webp",
  ],
  [
    "observability",
    "#083",
    "Observability",
    "/images/observability-thumbnail.webp",
  ],
  [
    "slo-error-budget",
    "#084",
    "SLOs and Error Budgets",
    "/images/slo-error-budget-thumbnail.webp",
  ],
  [
    "monitoring-vs-alerting",
    "#085",
    "Monitoring vs Alerting",
    "/images/monitoring-vs-alerting-thumbnail.webp",
  ],
  [
    "incident-management",
    "#086",
    "Incident Management",
    "/images/incident-management-thumbnail.webp",
  ],
  [
    "chaos-engineering",
    "#087",
    "Chaos Engineering",
    "/images/chaos-engineering-thumbnail.webp",
  ],
  [
    "shared-responsibility-model",
    "#088",
    "Shared Responsibility Model",
    "/images/shared-responsibility-model-thumbnail.webp",
  ],
  [
    "least-privilege",
    "#089",
    "Least Privilege",
    "/images/least-privilege-thumbnail.webp",
  ],
  [
    "defense-in-depth",
    "#090",
    "Defense in Depth",
    "/images/defense-in-depth-thumbnail.webp",
  ],
  [
    "encryption-at-rest-in-transit",
    "#091",
    "Encryption at Rest and in Transit",
    "/images/encryption-at-rest-in-transit-thumbnail.webp",
  ],
  [
    "secrets-management",
    "#092",
    "Secrets Management",
    "/images/secrets-management-thumbnail.webp",
  ],
  ["zero-trust", "#093", "Zero Trust", "/images/zero-trust-thumbnail.webp"],
  [
    "multi-account-strategy",
    "#094",
    "Multi-Account Strategy",
    "/images/multi-account-strategy-thumbnail.webp",
  ],
  [
    "well-architected-framework",
    "#095",
    "Well-Architected Framework",
    "/images/well-architected-framework-thumbnail.webp",
  ],
  [
    "regions-azs-edge-locations",
    "#096",
    "Regions, AZs and Edge Locations",
    "/images/regions-azs-edge-locations-thumbnail.webp",
  ],
  [
    "route-53-routing-failover",
    "#097",
    "Route 53 Routing and Failover",
    "/images/route-53-routing-failover-thumbnail.webp",
  ],
  [
    "cost-optimization",
    "#098",
    "Cost Optimization (FinOps)",
    "/images/cost-optimization-thumbnail.webp",
  ],
  [
    "pay-as-you-go-trade-offs",
    "#099",
    "Pay-as-You-Go Trade-Offs",
    "/images/pay-as-you-go-trade-offs-thumbnail.webp",
  ],
] as const;

// A face scrolls, but a card is meant to be read at a glance: these are the
// most any one card may ask of its reader, and a new card is held to them from
// its first commit.
const BUDGET = {
  definition: 200,
  componentName: 40,
  component: 130,
  step: 150,
  total: 960,
} as const;

// Everything a reader reads past the title: the definition, the three
// components and the four steps.
const readingLength = (card: ConceptCardData): number =>
  card.definition.length +
  card.components.reduce(
    (sum, { description }) => sum + description.length,
    0,
  ) +
  card.howItWorks.reduce((sum, { description }) => sum + description.length, 0);

describe("reading budget", () => {
  it.each(
    conceptCards.map((card) => [card.cardNumber, card.title, card] as const),
  )("keeps %s %s within the reading budget", (_number, _title, card) => {
    expect(card.definition.length, "definition").toBeLessThanOrEqual(
      BUDGET.definition,
    );
    card.components.forEach(({ name, description }, index) => {
      expect(name.length, `component ${index} name`).toBeLessThanOrEqual(
        BUDGET.componentName,
      );
      expect(description.length, `component ${index}`).toBeLessThanOrEqual(
        BUDGET.component,
      );
    });
    card.howItWorks.forEach(({ description }, index) => {
      expect(description.length, `step ${index + 1}`).toBeLessThanOrEqual(
        BUDGET.step,
      );
    });
    expect(readingLength(card), "total").toBeLessThanOrEqual(BUDGET.total);
  });
});

describe("conceptCards", () => {
  it("contains the complete Proxy learning contract", () => {
    expect(conceptCards[0]).toMatchObject({
      id: "proxy",
      cardNumber: "#001",
      type: "NETWORK",
      title: "Proxy",
      image: {
        src: "/images/proxy-thumbnail.webp",
        alt: "Three clients sending requests into a proxy, which forwards one on to a destination server",
      },
      definition:
        "A proxy receives a request from one system and forwards it to another on the requester’s behalf.",
      keywords: [
        "intermediary",
        "forward proxy",
        "reverse proxy",
        "routing",
        "caching",
      ],
    });
    expect(conceptCards[0].components).toHaveLength(3);
    expect(conceptCards[0].howItWorks).toHaveLength(4);
  });

  it("contains all eighty-seven concepts in the approved order", () => {
    expect(conceptCards).toHaveLength(expectedCards.length);
    expect(
      conceptCards.map(({ id, cardNumber, title, image }) => [
        id,
        cardNumber,
        title,
        image.src,
      ]),
    ).toEqual(expectedCards);
  });

  it("uses unique identifiers, numbers, and local illustrations", () => {
    expect(new Set(conceptCards.map(({ id }) => id)).size).toBe(
      expectedCards.length,
    );
    expect(new Set(conceptCards.map(({ cardNumber }) => cardNumber)).size).toBe(
      expectedCards.length,
    );
    expect(new Set(conceptCards.map(({ image }) => image.src)).size).toBe(
      expectedCards.length,
    );
    expect(
      conceptCards.every(({ image }) => image.src.startsWith("/images/")),
    ).toBe(true);
  });

  it("gives every card a complete learning contract", () => {
    for (const card of conceptCards) {
      expect([card.type, card.title, card.definition].every(Boolean)).toBe(
        true,
      );
      expect(card.image.alt).toBeTruthy();
      expect(card.keywords.length).toBeGreaterThan(0);
      expect(card.keywords.every(Boolean)).toBe(true);
      expect(card.components).toHaveLength(3);
      expect(
        card.components.every(({ name, description }) => name && description),
      ).toBe(true);
      expect(card.howItWorks.map(({ step }) => step)).toEqual([1, 2, 3, 4]);
      expect(card.howItWorks.every(({ description }) => description)).toBe(
        true,
      );
    }
  });

  it("gives every card sketch artwork of its own", () => {
    expect(
      new Set(conceptCards.map(({ image }) => image.sketch.src)).size,
    ).toBe(expectedCards.length);

    for (const card of conceptCards) {
      expect(card.image.sketch.src).toBe(`/images/${card.id}-sketch.svg`);
      expect(card.image.sketch.alt).toBeTruthy();
      // The drawing depicts something different from the photograph, so reusing
      // one description would misdescribe whichever artwork is on screen.
      expect(card.image.sketch.alt).not.toBe(card.image.alt);
    }
  });

  it("points every #NNN cross-reference at a card in the deck", () => {
    const numbers = new Set<string>(
      conceptCards.map(({ cardNumber }) => cardNumber),
    );
    const references = conceptCards.flatMap((card) =>
      [
        card.definition,
        ...card.components.map(({ description }) => description),
        ...card.howItWorks.map(({ description }) => description),
      ].flatMap((text) => text.match(/#\d{3}/g) ?? []),
    );

    expect(references.filter((reference) => !numbers.has(reference))).toEqual(
      [],
    );
  });

  it("distinguishes deprecated SSL from modern TLS", () => {
    const ssl = conceptCards.find(({ id }) => id === "ssl");
    const tls = conceptCards.find(({ id }) => id === "tls");

    expect(ssl?.definition).toMatch(/deprecated/i);
    expect(ssl?.definition).toMatch(/use TLS/i);
    expect(tls?.definition).toMatch(/modern protocol/i);
    expect(tls?.definition).toMatch(/optionally clients/i);
    expect(tls?.howItWorks[2]?.description).toMatch(
      /client authentication is optional/i,
    );
  });

  it("separates a publicly trusted CA from an organisation's own", () => {
    const publicCa = conceptCards.find(({ id }) => id === "public-ca");
    const privateCa = conceptCards.find(({ id }) => id === "private-ca");

    // The pair is only worth two cards if each says what the other does not:
    // who already trusts the root, and who is left rejecting the certificate.
    expect(publicCa?.definition).toMatch(/browsers and operating systems/i);
    expect(publicCa?.definition).toMatch(/without extra configuration/i);
    expect(publicCa?.howItWorks[1]?.description).toMatch(/validat/i);
    expect(publicCa?.keywords).toContain("trust store");

    expect(privateCa?.definition).toMatch(/own systems/i);
    expect(privateCa?.definition).toMatch(/trust its root/i);
    expect(privateCa?.howItWorks[1]?.description).toMatch(/distribut/i);
    expect(privateCa?.keywords).toContain("internal PKI");
  });

  it("presents a JWT as claims a service can verify without the issuer", () => {
    const jwt = conceptCards.find(({ id }) => id === "jwt");

    // The card earns its place only by saying what a session cookie does not:
    // the verifier needs the key, not a call back to whoever issued the token.
    expect(jwt?.definition).toMatch(/signed claims/i);
    expect(jwt?.definition).toMatch(/without calling back to the issuer/i);
    expect(jwt?.keywords).toContain("stateless");
    // Encoded is not encrypted is the mistake this card exists to prevent.
    expect(jwt?.components[1]?.description).toMatch(/not encrypted/i);
    expect(jwt?.howItWorks[3]?.description).toMatch(/expired/i);
  });

  it("explains Lambda throttling as a concurrency limit answered with 429", () => {
    const throttle = conceptCards.find(({ id }) => id === "lambda-throttle");

    expect(throttle?.definition).toMatch(/concurrenc/i);
    expect(throttle?.definition).toMatch(/429/);
    expect(throttle?.keywords).toContain("reserved concurrency");
    expect(throttle?.howItWorks[2]?.description).toMatch(
      /TooManyRequestsException/,
    );
    expect(throttle?.howItWorks[3]?.description).toMatch(/retr/i);
  });

  it("presents Lambda as event-driven code on managed execution environments", () => {
    const lambda = conceptCards.find(({ id }) => id === "aws-lambda");

    // The general card must carry what the throttle card assumes: an
    // invocation is an event, and the environment running it is Lambda's to
    // create, reuse, and bill for — not a server anyone provisions.
    expect(lambda?.definition).toMatch(/event/i);
    expect(lambda?.definition).toMatch(/execution environment/i);
    expect(lambda?.keywords).toContain("serverless");
    // Reuse is the whole reason a cold start is only sometimes paid.
    expect(lambda?.howItWorks[1]?.description).toMatch(/cold start/i);
    expect(lambda?.howItWorks[3]?.description).toMatch(/reuse|frozen/i);
    // Scaling belongs here; the 429 that ends it belongs to Lambda Throttle.
    expect(lambda?.howItWorks[3]?.description).toMatch(/concurren|scal/i);
    expect(lambda?.definition).not.toMatch(/429/);
  });

  it("presents an IAM role as an identity that is assumed, not owned", () => {
    const role = conceptCards.find(({ id }) => id === "aws-iam-role");

    // The card exists to break the habit of thinking of a role as a user with
    // credentials: nobody signs in as it, and what it hands out expires.
    expect(role?.definition).toMatch(/assume/i);
    expect(role?.definition).toMatch(/temporary/i);
    expect(role?.definition).not.toMatch(/password|access key id/i);
    expect(role?.keywords).toContain("trust policy");
    // The trust policy is the half of a role that a permissions policy is not,
    // and it is checked first — an allow it does not name never gets read.
    expect(role?.components[0]?.description).toMatch(/who/i);
    expect(role?.howItWorks[1]?.description).toMatch(/trust policy/i);
    expect(role?.howItWorks[2]?.description).toMatch(/expir/i);
    // What those permissions say is the policy card's story, not this one's.
    expect(role?.definition).not.toMatch(/explicit deny/i);
  });

  it("presents an IAM policy as a document evaluated deny-first", () => {
    const policy = conceptCards.find(({ id }) => id === "aws-iam-policy");

    // Two rules decide every AWS request, and both are counter-intuitive
    // enough to be the reason this card is in the deck.
    expect(policy?.definition).toMatch(/allow|deny/i);
    expect(policy?.keywords).toContain("least privilege");
    expect(policy?.components[0]?.name).toMatch(/statement/i);
    // An explicit deny wins outright; without an allow the answer is still no.
    expect(policy?.howItWorks[2]?.description).toMatch(/explicit deny/i);
    expect(policy?.howItWorks[3]?.description).toMatch(/allow/i);
    expect(policy?.howItWorks[3]?.description).toMatch(/default/i);
    // Who may assume a role is the role card's story, not this one's.
    expect(policy?.definition).not.toMatch(/assume/i);
  });

  it("presents OIDC as the identity OAuth 2.0 alone never states", () => {
    const oidc = conceptCards.find(({ id }) => id === "oidc");

    // The card only earns its slot beside JWT by naming what it layers on and
    // what that layer adds: authentication, carried in an ID token.
    expect(oidc?.definition).toMatch(/OAuth 2\.0/);
    expect(oidc?.definition).toMatch(/authenticat/i);
    expect(oidc?.definition).toMatch(/ID token/i);
    expect(oidc?.keywords).toContain("ID token");
    // Treating an access token as proof of identity is the mistake this card
    // exists to prevent, so the ID token component has to say the difference.
    expect(oidc?.components[2]?.description).toMatch(/access token/i);
    expect(oidc?.components[2]?.description).toMatch(/not proof/i);
    // The password stays with the provider — that is the point of the redirect.
    expect(oidc?.howItWorks[1]?.description).toMatch(
      /never reach the relying party/i,
    );
    // Verification is against published keys, the same contract JWT states.
    expect(oidc?.howItWorks[3]?.description).toMatch(/signature/i);
    expect(oidc?.howItWorks[3]?.description).toMatch(/audience/i);
  });

  it("presents Kafka as a retained stream many consumers read", () => {
    const kafka = conceptCards.find(({ id }) => id === "kafka");

    // The card is a general-purpose introduction, so the definition has to say
    // what Kafka is for: events kept for a while, not messages handed over once.
    expect(kafka?.definition).toMatch(/event/i);
    expect(kafka?.definition).toMatch(/retain|retention/i);
    expect(kafka?.keywords).toContain("consumer group");
    // Reading is not consuming — that is the habit a queue leaves behind, and
    // it is why one stream can feed several unrelated readers at once.
    expect(kafka?.components[1]?.description).toMatch(/append-only|log/i);
    expect(kafka?.components[1]?.description).toMatch(/does not remove/i);
    expect(kafka?.components[2]?.description).toMatch(/own offset/i);
    // Durability is the broker's job, and it is what makes the rest credible.
    expect(kafka?.components[0]?.description).toMatch(/replicat/i);
    expect(kafka?.howItWorks[1]?.description).toMatch(/append/i);
    expect(kafka?.howItWorks[3]?.description).toMatch(/retention/i);
  });

  it("presents Redis as memory first, with durability an opt-in", () => {
    const redis = conceptCards.find(({ id }) => id === "redis");

    // The card is the general introduction, so the definition has to say where
    // the data lives and what that buys — not pick the cache use case.
    expect(redis?.definition).toMatch(/in-memory/i);
    expect(redis?.definition).toMatch(/data structure/i);
    expect(redis?.keywords).toContain("key-value");
    // Values are typed. Treating Redis as a flat string cache is the habit the
    // keyspace component exists to correct.
    expect(redis?.components[0]?.description).toMatch(/hash|list|sorted set/i);
    expect(redis?.components[0]?.description).toMatch(/TTL|expire/i);
    // One command at a time is where the atomicity comes from, and it is also
    // why one slow command stalls every other client.
    expect(redis?.components[1]?.description).toMatch(/one command at a time/i);
    expect(redis?.components[1]?.description).toMatch(/atomic/i);
    // Durability is something you turn on. A default Redis restarts empty, and
    // that is the misconception this card exists to break.
    expect(redis?.components[2]?.description).toMatch(/RDB|AOF/);
    expect(redis?.howItWorks[1]?.description).toMatch(/memory|RAM/i);
    expect(redis?.howItWorks[3]?.description).toMatch(/evict/i);
    expect(redis?.howItWorks[3]?.description).toMatch(/restart/i);
  });

  it("presents RBAC as permissions held by roles, never by people", () => {
    const rbac = conceptCards.find(({ id }) => id === "rbac");

    // The card sits one level above the deck's IAM pair, so the definition has
    // to name the indirection itself rather than any one implementation of it.
    expect(rbac?.definition).toMatch(/role/i);
    expect(rbac?.definition).toMatch(/rather than to people/i);
    expect(rbac?.keywords).toContain("role assignment");
    // A subject holding a permission of its own is RBAC already abandoned.
    expect(rbac?.components[0]?.description).toMatch(/never/i);
    expect(rbac?.components[0]?.description).toMatch(/assignment/i);
    // A role is a job, not a person; carving it finer is where roles multiply.
    expect(rbac?.components[1]?.description).toMatch(/role explosion/i);
    // What an administrator hands out is the assignment, not the permission.
    expect(rbac?.howItWorks[1]?.description).toMatch(/assign/i);
    // Additive with no deny rule to write is the habit this card exists to
    // break: what no assigned role names is already refused.
    expect(rbac?.howItWorks[2]?.description).toMatch(/union/i);
    expect(rbac?.howItWorks[2]?.description).toMatch(/additive/i);
    expect(rbac?.howItWorks[2]?.description).toMatch(/deny/i);
    // Where RBAC stops: a rule that reads the request itself needs attributes.
    expect(rbac?.howItWorks[3]?.description).toMatch(/attribute/i);
  });

  it("presents Redis Cluster as slots routed to owners, not a proxy", () => {
    const cluster = conceptCards.find(({ id }) => id === "redis-cluster");

    // The card is the sequel to Redis, so the definition has to name what
    // sharding is done in units of — slots, never keys or nodes.
    expect(cluster?.definition).toMatch(/16384/);
    expect(cluster?.definition).toMatch(/slot/i);
    expect(cluster?.keywords).toContain("hash slot");
    // A slot is what a shard owns and what a resharding moves. Thinking in
    // keys is what makes resharding look impossible.
    expect(cluster?.components[0]?.description).toMatch(/CRC16/);
    expect(cluster?.components[0]?.description).toMatch(/hash tag/i);
    // Availability is per shard: a promoted replica takes its own slots, and
    // slots with no live owner leave the cluster short rather than the whole
    // keyspace down.
    expect(cluster?.components[1]?.description).toMatch(/replica/i);
    expect(cluster?.components[1]?.description).toMatch(/majority/i);
    // There is no proxy in front of a cluster. The client holds the map and
    // follows the redirect itself — the habit this card exists to correct.
    expect(cluster?.components[2]?.description).toMatch(
      /no proxy|without a proxy/i,
    );
    expect(cluster?.components[2]?.description).toMatch(/MOVED/);
    expect(cluster?.howItWorks[1]?.description).toMatch(/own|owner/i);
    expect(cluster?.howItWorks[2]?.description).toMatch(/MOVED/);
    expect(cluster?.howItWorks[2]?.description).toMatch(/ASK/);
    // Where the model stops: a command whose keys hash apart is refused, and
    // co-locating them is a deliberate act.
    expect(cluster?.howItWorks[3]?.description).toMatch(/CROSSSLOT/);
    expect(cluster?.howItWorks[3]?.description).toMatch(/hash tag/i);
  });

  it("separates what a container may see from what it may consume", () => {
    const container = conceptCards.find(({ id }) => id === "container");

    // The card exists to break the "a container is a small VM" habit: it is a
    // process on the host's own kernel, which is both why it costs so little
    // and why the boundary is thinner than it looks.
    expect(container?.definition).toMatch(/process/i);
    expect(container?.definition).toMatch(/kernel/i);
    expect(container?.keywords).toContain("namespace");
    expect(container?.keywords).toContain("cgroup");
    // A digest is the bytes; a tag is a pointer that moves underneath you.
    expect(container?.components[0]?.description).toMatch(/digest/i);
    expect(container?.components[0]?.description).toMatch(/tag/i);
    // Isolation is granted one resource at a time, so it is given away one
    // resource at a time — the reason a single flag can undo it.
    expect(container?.components[1]?.description).toMatch(/see/i);
    expect(container?.components[1]?.description).toMatch(/--net=host/);
    // A memory limit is not backpressure. The kernel enforces it by killing.
    expect(container?.components[2]?.description).toMatch(/consume/i);
    expect(container?.components[2]?.description).toMatch(/kill/i);
    // The image stays read-only; the writes land in a layer above it.
    expect(container?.howItWorks[1]?.description).toMatch(/copy-on-write/i);
    expect(container?.howItWorks[1]?.description).toMatch(/writable layer/i);
    // No boot, the same kernel: why it starts in milliseconds, and why an
    // escape from it lands on the host rather than in a hypervisor.
    expect(container?.howItWorks[2]?.description).toMatch(/kernel/i);
    // Where the model stops: the container is PID 1, and nothing it wrote to
    // its own filesystem outlives it.
    expect(container?.howItWorks[3]?.description).toMatch(/PID 1/);
    expect(container?.howItWorks[3]?.description).toMatch(/volume/i);
  });
  it("makes state the third input a plan compares, not a cache", () => {
    const state = conceptCards.find(({ id }) => id === "terraform-state");

    // The card exists to replace "Terraform diffs my config against the cloud"
    // with the comparison it actually runs. Everything surprising about a plan
    // comes from that third input being something other than you assumed.
    expect(state?.definition).toMatch(/three-way/i);
    expect(state?.definition).toMatch(/address/i);
    expect(state?.keywords).toContain("drift");
    // Losing the file loses the binding, not the infrastructure — and the file
    // holds whatever the provider returned, secrets included.
    expect(state?.components[0]?.description).toMatch(
      /create everything again/i,
    );
    expect(state?.components[0]?.description).toMatch(/secret/i);
    // Shared state is what forces exclusive writes, so the backend decides both.
    expect(state?.components[1]?.description).toMatch(/local/i);
    expect(state?.components[2]?.description).toMatch(/force-unlock/i);
    // Drift is real state moving under Terraform, and it has an author.
    expect(state?.howItWorks[0]?.description).toMatch(/drift/i);
    // Deleting a resource block is a destroy, which is why removing code ships.
    expect(state?.howItWorks[1]?.description).toMatch(/destroy/i);
    // State is written per resource, so the answer to a failed apply is another
    // apply — never an editor.
    expect(state?.howItWorks[2]?.description).toMatch(/lock/i);
    expect(state?.howItWorks[2]?.description).toMatch(/hand-edit/i);
    // The binding is by address, so a rename and an import are both map edits
    // that leave the cloud untouched.
    expect(state?.howItWorks[3]?.description).toMatch(/moved/i);
    expect(state?.howItWorks[3]?.description).toMatch(/import/i);
  });

  it("presents a pod as one shared sandbox that is replaced, never repaired", () => {
    const pod = conceptCards.find(({ id }) => id === "kubernetes-pod");

    // The card exists to break "a pod is just a container": it is the unit of
    // scheduling, and what the containers inside it share is the whole point.
    // It shares its chip with #041, the machine it is scheduled onto.
    expect(pod?.type).toBe("K8S");
    expect(pod?.definition).toMatch(/sandbox/i);
    expect(pod?.definition).toMatch(/schedul/i);
    expect(pod?.keywords).toContain("sidecar");
    expect(pod?.keywords).toContain("ephemeral");
    // Sharing one network namespace is both the reason to co-locate two
    // containers and the reason they cannot both claim a port.
    expect(pod?.components[0]?.description).toMatch(/network namespace/i);
    expect(pod?.components[0]?.description).toMatch(/localhost/i);
    // Init containers finish before the rest start, and readiness is all-or-nothing.
    expect(pod?.components[1]?.description).toMatch(/init container/i);
    expect(pod?.components[1]?.description).toMatch(/Ready/);
    // Requests are a claim the scheduler subtracts, so an unschedulable pod
    // waits rather than crashes.
    expect(pod?.components[2]?.description).toMatch(/request/i);
    expect(pod?.components[2]?.description).toMatch(/Pending/);
    // The node is chosen once and never revisited.
    expect(pod?.howItWorks[0]?.description).toMatch(/scheduler/i);
    expect(pod?.howItWorks[0]?.description).toMatch(/never rescheduled/i);
    // The sandbox is built before the containers, which is why a restart keeps the IP.
    expect(pod?.howItWorks[1]?.description).toMatch(/sandbox/i);
    expect(pod?.howItWorks[1]?.description).toMatch(/IP/);
    // Liveness and readiness answer different questions; confusing them is the outage.
    expect(pod?.howItWorks[2]?.description).toMatch(/liveness/i);
    expect(pod?.howItWorks[2]?.description).toMatch(/readiness/i);
    // Where the model stops: the replacement is a different pod, so nothing
    // durable and nothing addressable may live on this one.
    expect(pod?.howItWorks[3]?.description).toMatch(/volume/i);
    expect(pod?.howItWorks[3]?.description).toMatch(/Service/);
  });

  it("presents Prometheus as a server that pulls and keeps what it scraped", () => {
    const prometheus = conceptCards.find(({ id }) => id === "prometheus");

    // The direction of the arrow is the whole model, and the reason a target
    // that is down leaves no data rather than reporting its own outage.
    expect(prometheus?.definition).toMatch(/pulls/i);
    expect(prometheus?.definition).toMatch(/nothing is pushed to it/i);
    expect(prometheus?.keywords).toContain("time series");
    expect(prometheus?.components[0]?.description).toMatch(/exporter/i);
    // Identity is name plus labels, which is why an unbounded label value is
    // not an extra attribute but an unbounded number of series.
    expect(prometheus?.components[1]?.description).toMatch(/different series/i);
    expect(prometheus?.components[1]?.description).toMatch(/unbounded/i);
    // Prometheus evaluates alerting rules; Alertmanager is what notifies.
    expect(prometheus?.components[2]?.description).toMatch(/Alertmanager/);
    // Resolution is the scrape interval and nothing finer.
    expect(prometheus?.howItWorks[1]?.description).toMatch(/scrape interval/i);
    // Where the model stops, and what the federation card picks up.
    expect(prometheus?.howItWorks[2]?.description).toMatch(/no clustering/i);
    expect(prometheus?.howItWorks[3]?.description).toMatch(/stale/i);
  });

  it("presents federation as one Prometheus scraping another", () => {
    const federation = conceptCards.find(
      ({ id }) => id === "prometheus-federation",
    );

    // Nothing new is invented for it: the transport is the same pull.
    expect(federation?.definition).toMatch(/one Prometheus scraping another/i);
    expect(federation?.definition).toMatch(/\/federate/);
    expect(federation?.keywords).toContain("match[]");
    // A leaf is never told it has been federated, so the aggregate fails alone.
    expect(federation?.components[0]?.description).toMatch(
      /does not know the global exists/i,
    );
    // match[] is the whole control surface, and empty selects nothing.
    expect(federation?.components[1]?.description).toMatch(/matches nothing/i);
    expect(federation?.components[1]?.description).toMatch(/cardinality/i);
    // Without honor_labels the global overwrites what the leaf said it was.
    expect(federation?.components[2]?.description).toMatch(/honor_labels/);
    expect(federation?.components[2]?.description).toMatch(/external_labels/);
    // The copy lands at the global's resolution, so the detail stays on the leaf.
    expect(federation?.howItWorks[2]?.description).toMatch(/resolution/i);
    // Where it stops: federation is a summary, not long-term storage.
    expect(federation?.howItWorks[3]?.description).toMatch(/remote write/i);
  });

  it("presents the ALB as a balancer that reads the request", () => {
    const alb = conceptCards.find(({ id }) => id === "aws-alb");

    // Layer 7 is the whole card: it parses the request before choosing.
    expect(alb?.definition).toMatch(/layer 7/i);
    expect(alb?.definition).toMatch(/terminates/i);
    expect(alb?.keywords).toContain("listener rule");
    // Rules are ordered and the first match wins, so a broad rule above a
    // narrow one silently swallows it.
    expect(alb?.components[0]?.description).toMatch(/first/i);
    expect(alb?.components[0]?.description).toMatch(/default action/i);
    // A rule names a target group, and the group owns the health check.
    expect(alb?.components[1]?.description).toMatch(/target group/i);
    expect(alb?.components[1]?.description).toMatch(/503/);
    // Two connections is why the caller survives only as a header.
    expect(alb?.components[2]?.description).toMatch(/X-Forwarded-For/);
    expect(alb?.components[2]?.description).toMatch(/trusting/i);
    // Nothing can be chosen before the request has been read.
    expect(alb?.howItWorks[0]?.description).toMatch(/TLS is terminated/i);
    expect(alb?.howItWorks[1]?.description).toMatch(/priority order/i);
    // The target is picked from the healthy members, not from the group.
    expect(alb?.howItWorks[2]?.description).toMatch(/healthy/i);
    // Where the model stops: no HTTP, nothing to match on.
    expect(alb?.howItWorks[3]?.description).toMatch(/cannot parse/i);
    expect(alb?.howItWorks[3]?.description).toMatch(/latency/i);
  });

  it("presents the NLB as a balancer that never opens the packet", () => {
    const nlb = conceptCards.find(({ id }) => id === "aws-nlb");

    // Layer 4 is the whole card: it forwards without reading.
    expect(nlb?.definition).toMatch(/layer 4/i);
    expect(nlb?.definition).toMatch(/without reading/i);
    expect(nlb?.keywords).toContain("flow hash");
    // A listener here is a port, and the absence of rules is the trade.
    expect(nlb?.components[0]?.description).toMatch(/no rules/i);
    expect(nlb?.components[1]?.description).toMatch(/hashing/i);
    // Sticky means sticky to a flow, not to a client.
    expect(nlb?.components[1]?.description).toMatch(/not to a client/i);
    // Static addresses, and the source IP the target actually sees.
    expect(nlb?.components[2]?.description).toMatch(/Elastic IP/);
    expect(nlb?.components[2]?.description).toMatch(/source address/i);
    // Nothing is terminated, so there is no handshake in the path.
    expect(nlb?.howItWorks[0]?.description).toMatch(/nothing is terminated/i);
    // The choice is made once per flow and then repeated for free.
    expect(nlb?.howItWorks[1]?.description).toMatch(/once/i);
    expect(nlb?.howItWorks[2]?.description).toMatch(/drained/i);
    // Where the model stops: no header can be added to a packet nobody opened.
    expect(nlb?.howItWorks[3]?.description).toMatch(/proxy protocol/i);
  });

  it("makes the route table, not the subnet, decide what a VPC reaches", () => {
    const vpc = conceptCards.find(({ id }) => id === "aws-vpc");

    // The card exists to kill one misconception: that "public subnet" is a
    // property a subnet has, rather than a row in the table beside it.
    expect(vpc?.definition).toMatch(/nothing about a subnet makes it public/i);
    expect(vpc?.definition).toMatch(/route table/i);
    expect(vpc?.keywords).toContain("route table");
    // The local route is why "private" never meant isolated from the VPC.
    expect(vpc?.components[1]?.description).toMatch(/cannot be removed/i);
    expect(vpc?.howItWorks[1]?.description).toMatch(/never meant isolated/i);
    // No matching row is not a firewall decision, and saying so is the point.
    expect(vpc?.howItWorks[2]?.description).toMatch(/lack of a route/i);
    // Stateful against stateless is where a correct outbound rule still fails.
    expect(vpc?.components[2]?.description).toMatch(/stateless/i);
    expect(vpc?.howItWorks[3]?.description).toMatch(/stateful/i);
    // Where the model stops: a VPC is one region and a subnet is one zone.
    expect(vpc?.howItWorks[3]?.description).toMatch(/peering/i);
  });
  it("makes a subnet public by two separate things, not by a setting", () => {
    const subnet = conceptCards.find(({ id }) => id === "aws-subnet");

    // The card exists to finish what the VPC card starts: there is no flag,
    // and the route alone is only half of what "public" means.
    expect(subnet?.definition).toMatch(/no public or private setting/i);
    expect(subnet?.definition).toMatch(/neither one works alone/i);
    expect(subnet?.keywords).toContain("main route table");
    // A subnet nobody associated is still governed by a table.
    expect(subnet?.components[0]?.description).toMatch(/main route table/i);
    expect(subnet?.components[0]?.description).toMatch(/never explicitly/i);
    // The address and the route are each useless without the other.
    expect(subnet?.components[1]?.description).toMatch(/one-to-one NAT/i);
    expect(subnet?.components[1]?.description).toMatch(/equally unreachable/i);
    expect(subnet?.howItWorks[1]?.description).toMatch(/never mentions/i);
    // The one hop everybody draws is really two subnets and two tables.
    expect(subnet?.components[2]?.description).toMatch(
      /stands in a public subnet/i,
    );
    expect(subnet?.howItWorks[2]?.description).toMatch(/cross-zone/i);
    // Where the model stops: no route at all, and IPv6 with no NAT to speak of.
    expect(subnet?.components[2]?.description).toMatch(/egress-only/i);
    expect(subnet?.howItWorks[3]?.description).toMatch(/no route at all/i);
    expect(subnet?.howItWorks[3]?.description).toMatch(/IPv6/);
  });

  it("makes the CIDR block the one decision a VPC cannot take back", () => {
    const cidr = conceptCards.find(({ id }) => id === "aws-cidr");

    // Every other card in this run is a row you edit. This one exists to say
    // that the range underneath them all is chosen once and never again.
    expect(cidr?.definition).toMatch(/cannot be taken back/i);
    expect(cidr?.keywords).toContain("secondary CIDR block");
    // The arithmetic nobody does: five addresses gone from every subnet.
    expect(cidr?.components[0]?.description).toMatch(/eleven/i);
    expect(cidr?.components[0]?.description).toMatch(/bits/i);
    expect(cidr?.howItWorks[0]?.description).toMatch(/reserves five/i);
    // A secondary block adds space beside the mistake; it does not repair it.
    expect(cidr?.components[1]?.description).toMatch(/beside/i);
    expect(cidr?.components[1]?.description).toMatch(/cannot be resized/i);
    expect(cidr?.howItWorks[1]?.description).toMatch(/immutable/i);
    // What the range really decides is every network you may later connect to.
    expect(cidr?.components[2]?.description).toMatch(/overlap/i);
    expect(cidr?.components[2]?.description).toMatch(/peer/i);
    expect(cidr?.howItWorks[2]?.description).toMatch(/on-premises/i);
    // Where the model stops: IPv6 deletes the problem by deleting the choice.
    expect(cidr?.howItWorks[3]?.description).toMatch(/\/56/);
    expect(cidr?.howItWorks[3]?.description).toMatch(/\/64/);
    expect(cidr?.howItWorks[3]?.description).toMatch(/never yours to pick/i);
  });

  it("makes the route table a lookup rather than a list", () => {
    const table = conceptCards.find(({ id }) => id === "aws-route-table");

    // The card exists to replace "the rows are checked in order" with the rule
    // that actually decides, and with the two places that rule is not enough.
    expect(table?.definition).toMatch(/not a list/i);
    expect(table?.definition).toMatch(/most specific/i);
    expect(table?.keywords).toContain("longest prefix match");
    // The local route beats a propagated route that is more specific than it.
    expect(table?.components[0]?.description).toMatch(/even when/i);
    expect(table?.components[0]?.description).toMatch(/propagated/i);
    expect(table?.howItWorks[1]?.description).toMatch(/static beats/i);
    // A row nobody wrote, and a row whose target left without it.
    expect(table?.components[1]?.description).toMatch(/blackhole/i);
    expect(table?.components[1]?.description).toMatch(/somebody else/i);
    expect(table?.howItWorks[2]?.description).toMatch(/looks like a firewall/i);
    // A table associated with a gateway is how ingress is inspected at all.
    expect(table?.components[2]?.description).toMatch(/gateway route table/i);
    // Undeletable and unbeatable turn out to be different words.
    expect(table?.components[2]?.description).toMatch(/undeletable/i);
    // Where the model stops: the other kind of route table entirely.
    expect(table?.howItWorks[3]?.description).toMatch(/Transit Gateway/i);
  });

  it("meters the NAT gateway and caps it by ports rather than bandwidth", () => {
    const nat = conceptCards.find(({ id }) => id === "aws-nat-gateway");

    // #030 already stands it in a public subnet. This card is about what it
    // costs, what it runs out of, and the one that never sees the internet.
    expect(nat?.definition).toMatch(/per gigabyte/i);
    expect(nat?.keywords).toContain("port allocation");
    // The bill's usual surprise is traffic that should never have been on it.
    expect(nat?.components[0]?.description).toMatch(/gateway endpoint/i);
    expect(nat?.components[0]?.description).toMatch(/free/i);
    // Bandwidth scales itself; the ceiling is per destination, not per gateway.
    expect(nat?.components[1]?.description).toMatch(/55,000/);
    expect(nat?.components[1]?.description).toMatch(/unique destination/i);
    expect(nat?.components[1]?.description).toMatch(/ErrorPortAllocation/);
    // An idle connection does not fail quietly.
    expect(nat?.howItWorks[2]?.description).toMatch(/350/);
    expect(nat?.howItWorks[2]?.description).toMatch(/RST/);
    // It is not a filter, and the private one is not an internet device.
    expect(nat?.components[2]?.description).toMatch(
      /cannot attach a security group/i,
    );
    expect(nat?.components[2]?.description).toMatch(/network ACL/i);
    expect(nat?.components[2]?.description).toMatch(/private NAT gateway/i);
    expect(nat?.components[2]?.description).toMatch(/overlapping/i);
    // Where the model stops: no NAT for IPv6, and nothing inbound can start.
    expect(nat?.howItWorks[3]?.description).toMatch(/egress-only/i);
    expect(nat?.howItWorks[3]?.description).toMatch(/never a destination/i);
  });

  it("hides the internet gateway's translation from the instance behind it", () => {
    const gateway = conceptCards.find(
      ({ id }) => id === "aws-internet-gateway",
    );

    // #030 and #032 already say a route to this gateway is half of "public".
    // This card is about the translation nobody sees underneath that route.
    expect(gateway?.definition).toMatch(/one-to-one/i);
    expect(gateway?.keywords).toContain("one-to-one NAT");
    // The address is on the gateway, so neither the OS nor DNS inside the VPC
    // ever hands it back — and reaching for it anyway leaves and returns.
    expect(gateway?.components[0]?.description).toMatch(/instance metadata/i);
    expect(gateway?.components[0]?.description).toMatch(/private address/i);
    expect(gateway?.components[0]?.description).toMatch(/references/i);
    // Nothing to size and nothing to filter, which is not the same as free.
    expect(gateway?.components[1]?.description).toMatch(/no security group/i);
    expect(gateway?.components[1]?.description).toMatch(/by the hour/i);
    expect(gateway?.components[1]?.description).toMatch(/5 Gbps/);
    // IPv6 crosses it untouched, so the same row that lets traffic out lets it
    // in, and outbound-only is a different resource entirely.
    expect(gateway?.components[2]?.description).toMatch(/egress-only/i);
    expect(gateway?.components[2]?.description).toMatch(/blackhole/i);
    // The mapping predates the packet, which is why inbound can start here and
    // cannot on #033.
    expect(gateway?.howItWorks[1]?.description).toMatch(
      /static and symmetric/i,
    );
    expect(gateway?.howItWorks[2]?.description).toMatch(/Elastic IP/);
    // Where the model stops: it carries no policy, and grants nothing to an
    // interface without an address of its own.
    expect(gateway?.howItWorks[3]?.description).toMatch(/no policy/i);
    expect(gateway?.howItWorks[3]?.description).toMatch(/NAT gateway/i);
  });

  it("makes the transit gateway a router with tables of its own", () => {
    const transit = conceptCards.find(({ id }) => id === "aws-transit-gateway");

    // #029 ends by naming this card. The fact it hangs on is that attaching is
    // not connecting: the gateway routes, so there is a second lookup.
    expect(transit?.definition).toMatch(/matched twice/i);
    expect(transit?.keywords).toContain("association and propagation");
    // Association picks the one table that judges an attachment's ingress;
    // propagation fills the many tables that learn its ranges.
    expect(transit?.components[0]?.description).toMatch(/associated with/i);
    expect(transit?.components[0]?.description).toMatch(/propagation/i);
    // Nothing is filtered at the gateway, so isolation is a count of tables.
    expect(transit?.components[1]?.description).toMatch(/no security group/i);
    expect(transit?.components[1]?.description).toMatch(/same CIDR/i);
    // The attachment is where the zones, the money and the asymmetry live.
    expect(transit?.components[2]?.description).toMatch(/Availability Zone/);
    expect(transit?.components[2]?.description).toMatch(/dropped/i);
    expect(transit?.components[2]?.description).toMatch(/appliance mode/i);
    // The default tables are why the first setup works without being understood.
    expect(transit?.howItWorks[0]?.description).toMatch(/default route table/i);
    expect(transit?.howItWorks[1]?.description).toMatch(/matched again/i);
    // The way back inherits nothing from the way out.
    expect(transit?.howItWorks[2]?.description).toMatch(/separate decision/i);
    expect(transit?.howItWorks[2]?.description).toMatch(/blackhole/i);
    // Where the model stops: it routes, and it does nothing else.
    expect(transit?.howItWorks[3]?.description).toMatch(/no translation/i);
    expect(transit?.howItWorks[3]?.description).toMatch(/non-transitive/i);
  });

  it("makes the security group an allow-only filter on the interface", () => {
    const group = conceptCards.find(({ id }) => id === "aws-security-group");

    // #029, #033, #034 and #035 all defer to this card: the rule that matters
    // sits on the interface. The fact the rest follows from is that the list
    // holds allows only, so a rule can widen reach and never narrow it.
    expect(group?.definition).toMatch(/allow-only/i);
    expect(group?.definition).toMatch(/network interface/i);
    expect(group?.definition).toMatch(/stateful/i);
    expect(group?.keywords).toContain("security group reference");
    // Every group on one interface is unioned, so nothing overrides anything.
    expect(group?.components[0]?.description).toMatch(/union/i);
    expect(group?.components[0]?.description).toMatch(/no order/i);
    expect(group?.components[0]?.description).toMatch(/deletion/i);
    // Stateful means the reply needs no rule, and a new group admits nothing.
    expect(group?.components[1]?.description).toMatch(/automatically/i);
    expect(group?.components[1]?.description).toMatch(/no inbound/i);
    // A rule can name a group, and a Transit Gateway is where that stops working.
    expect(group?.components[2]?.description).toMatch(/prefix list/i);
    expect(group?.components[2]?.description).toMatch(/Transit Gateway/i);
    // A new group is already a complete filter before anybody edits it.
    expect(group?.howItWorks[0]?.description).toMatch(/no inbound rule/i);
    expect(group?.howItWorks[1]?.description).toMatch(/no first match/i);
    expect(group?.howItWorks[1]?.description).toMatch(/timeout/i);
    expect(group?.howItWorks[2]?.description).toMatch(/judges a flow/i);
    // Where the model stops: it cannot deny, and it is the last hop, not the
    // first — which is the handover to #037.
    expect(group?.howItWorks[3]?.description).toMatch(/cannot deny/i);
    expect(group?.howItWorks[3]?.description).toMatch(/next card/i);
  });

  it("makes the network ACL the stateless half of the pair", () => {
    const acl = conceptCards.find(({ id }) => id === "aws-network-acl");

    // #036 ends by handing over to this card twice: it cannot deny, and it
    // cannot see inside a subnet. Stateless is the whole of the difference.
    expect(acl?.definition).toMatch(/stateless/i);
    expect(acl?.definition).toMatch(/on the subnet/i);
    expect(acl?.definition).toMatch(/each direction/i);
    expect(acl?.keywords).toContain("ephemeral port range");
    // Ordered and finished at the first match — the inverse of the union.
    expect(acl?.components[0]?.description).toMatch(/ascending order/i);
    expect(acl?.components[0]?.description).toMatch(/32766/);
    expect(acl?.components[0]?.description).toMatch(/asterisk/i);
    // The return rule is the one that is missing, and the timeout it causes.
    expect(acl?.components[1]?.description).toMatch(/1024 to 65535/);
    expect(acl?.components[1]?.description).toMatch(/times out/i);
    // The one thing a security group cannot express at all.
    expect(acl?.components[2]?.description).toMatch(/no deny/i);
    // A custom list denies everything, which is how this layer is first met.
    expect(acl?.howItWorks[0]?.description).toMatch(/denies everything/i);
    expect(acl?.howItWorks[1]?.description).toMatch(/first match/i);
    expect(acl?.howItWorks[2]?.description).toMatch(/judged again/i);
    // Where the model stops: it sits on the boundary, so it never sees a
    // conversation that stays inside the subnet.
    expect(acl?.howItWorks[3]?.description).toMatch(/same subnet/i);
    expect(acl?.howItWorks[3]?.description).toMatch(/metadata/i);
  });

  it("splits the VPC endpoint into the row and the address", () => {
    const endpoint = conceptCards.find(({ id }) => id === "aws-vpc-endpoint");

    // #030 says an interface endpoint reaches a service with no route at all
    // and #033 says a gateway endpoint is the fix for its biggest bill. Both
    // are promises this card keeps, and the two kinds share only the name.
    expect(endpoint?.definition).toMatch(/no way out/i);
    expect(endpoint?.definition).toMatch(/row in a route table/i);
    expect(endpoint?.definition).toMatch(/found by name/i);
    expect(endpoint?.keywords).toContain("prefix list");
    // The gateway endpoint: two services, a prefix list, free, and stuck here.
    expect(endpoint?.components[0]?.description).toMatch(/S3 and DynamoDB/);
    expect(endpoint?.components[0]?.description).toMatch(/prefix list/i);
    expect(endpoint?.components[0]?.description).toMatch(/no hourly charge/i);
    expect(endpoint?.components[0]?.description).toMatch(/Transit Gateway/i);
    // The interface endpoint: an ENI, filterable, metered, and reachable.
    expect(endpoint?.components[1]?.description).toMatch(
      /elastic network interface/i,
    );
    expect(endpoint?.components[1]?.description).toMatch(/security group/i);
    expect(endpoint?.components[1]?.description).toMatch(/per gigabyte/i);
    // Private DNS is the switch that decides whether any of it is used.
    expect(endpoint?.components[2]?.description).toMatch(/private DNS/i);
    expect(endpoint?.components[2]?.description).toMatch(/endpoint policy/i);
    expect(endpoint?.howItWorks[1]?.description).toMatch(/prefix list/i);
    expect(endpoint?.howItWorks[2]?.description).toMatch(/no route was/i);
    // Where the model stops: a service, not a network — and the bill does not
    // fall until the old path stops being taken.
    expect(endpoint?.howItWorks[3]?.description).toMatch(
      /a service, not a network/i,
    );
    expect(endpoint?.howItWorks[3]?.description).toMatch(/still metering/i);
  });
  it("makes the TCP connection an agreement about numbers", () => {
    const tcp = conceptCards.find(({ id }) => id === "tcp");

    // The whole card derives from one fact: a connection is state held by two
    // hosts about how to number bytes, not a pipe the network holds open.
    expect(tcp?.definition).toMatch(/agreement between two ends/i);
    expect(tcp?.definition).toMatch(/number bytes/i);
    expect(tcp?.keywords).toContain("sliding window");
    // The handshake exists to agree the first number, and what it leaves
    // behind is named by the four-tuple and outlives the close.
    expect(tcp?.components[0]?.description).toMatch(/initial sequence number/i);
    expect(tcp?.components[0]?.description).toMatch(/four-tuple/i);
    expect(tcp?.components[0]?.description).toMatch(/TIME_WAIT/);
    // An acknowledgement names the next byte expected, and what arrives is a
    // stream rather than the messages that were written.
    expect(tcp?.components[1]?.description).toMatch(/next byte it expects/i);
    expect(tcp?.components[1]?.description).toMatch(/byte stream/i);
    // The window is two numbers and only one of them is ever advertised.
    expect(tcp?.components[2]?.description).toMatch(/receive window/i);
    expect(tcp?.components[2]?.description).toMatch(/congestion window/i);
    expect(tcp?.howItWorks[2]?.description).toMatch(/fast retransmit/i);
    // Where the model stops: the price of the agreement, and what happens when
    // something in the path quietly forgets it.
    expect(tcp?.howItWorks[3]?.description).toMatch(/head-of-line/i);
    expect(tcp?.howItWorks[3]?.description).toMatch(/keepalive/i);
  });
  it("makes UDP the transport with the agreement taken out", () => {
    const udp = conceptCards.find(({ id }) => id === "udp");

    // #039 is a card about an agreement between two ends. This one is the same
    // layer with that agreement removed, so it is defined by what is absent.
    expect(udp?.definition).toMatch(/remove the agreement/i);
    expect(udp?.definition).toMatch(/nothing is remembered/i);
    expect(udp?.keywords).toContain("datagram");
    // The header is the whole promise, and the boundary survives the trip.
    expect(udp?.components[0]?.description).toMatch(/eight bytes/i);
    expect(udp?.components[0]?.description).toMatch(/one send is one receive/i);
    // Nothing is kept between one datagram and the next, connect() included.
    expect(udp?.components[1]?.description).toMatch(/establishes nothing/i);
    expect(udp?.components[1]?.description).toMatch(/no congestion control/i);
    expect(udp?.components[1]?.description).toMatch(/fragment/i);
    // What the absence buys, and who spends it.
    expect(udp?.components[2]?.description).toMatch(/head-of-line/i);
    expect(udp?.components[2]?.description).toMatch(/multicast/i);
    expect(udp?.components[2]?.description).toMatch(/QUIC/);
    expect(udp?.howItWorks[2]?.description).toMatch(/does not supply/i);
    // Where the model stops: unreliable describes the transport, not the
    // connection somebody has built on top of it.
    expect(udp?.howItWorks[3]?.description).toMatch(
      /where the agreement lives/i,
    );
    expect(udp?.howItWorks[3]?.description).toMatch(/#039/);
  });

  it("makes the Kubernetes Node a machine the cluster only reads about", () => {
    const node = conceptCards.find(({ id }) => id === "kubernetes-node");

    // The whole card: the control plane owns no machine, it reads what the
    // machine says about itself — and when that stops, nothing is repaired.
    expect(node?.type).toBe("K8S");
    expect(node?.definition).toMatch(/observes rather than owns/i);
    expect(node?.definition).toMatch(/nothing is repaired/i);
    expect(node?.keywords).toContain("allocatable");
    expect(node?.keywords).toContain("taint");
    // Allocatable is the only figure the scheduler sees, and it is compared
    // against a claim rather than a measurement.
    expect(node?.components[0]?.description).toMatch(/kube-reserved/);
    expect(node?.components[0]?.description).toMatch(
      /claim, not a measurement/i,
    );
    // The lease is the heartbeat, and the pods do not move when it stops.
    expect(node?.components[1]?.description).toMatch(/Lease/);
    expect(node?.components[1]?.description).toMatch(/300 seconds/);
    // A label attracts and the pod chooses it; a taint repels and the node does.
    expect(node?.components[2]?.description).toMatch(/NoExecute/);
    expect(node?.components[2]?.description).toMatch(/cordon/i);
    // Local eviction is the kubelet's own decision, and it is not an OOM kill.
    expect(node?.howItWorks[2]?.description).toMatch(/BestEffort/);
    expect(node?.howItWorks[2]?.description).toMatch(/#022/);
    // Where the model stops: a unit of failure, never a unit of identity.
    expect(node?.howItWorks[3]?.description).toMatch(
      /unit of failure, not a unit of identity/i,
    );
    expect(node?.howItWorks[3]?.description).toMatch(/#024/);
  });
  it("draws the cluster as one door with a plane on either side of it", () => {
    const cluster = conceptCards.find(({ id }) => id === "kubernetes-cluster");

    expect(cluster?.cardNumber).toBe("#042");
    expect(cluster?.type).toBe("K8S");
    // The architecture is a star, not the mesh every whiteboard draws.
    expect(cluster?.definition).toMatch(/two planes and one door/i);
    expect(cluster?.definition).toMatch(/star/i);
    expect(cluster?.keywords).toContain("control plane");
    expect(cluster?.keywords).toContain("api server");
    // etcd is the cluster, and only the API server may touch it.
    expect(cluster?.components[0]?.description).toMatch(/etcd/);
    expect(cluster?.components[0]?.description).toMatch(/only process/i);
    expect(cluster?.components[0]?.description).toMatch(/quorum/i);
    // The kubelet pulls its work; nothing dials into a node to place a pod.
    expect(cluster?.components[1]?.description).toMatch(/CRI/);
    expect(cluster?.components[1]?.description).toMatch(/nodeName/);
    expect(cluster?.components[1]?.description).toMatch(/no listening port/i);
    // The wiring is the design: one hub, spokes outbound, loops level-triggered.
    expect(cluster?.components[2]?.description).toMatch(/level-triggered/i);
    expect(cluster?.components[2]?.description).toMatch(/chokepoint/i);
    // A write is a record of intent, acknowledged before anything runs.
    expect(cluster?.howItWorks[0]?.description).toMatch(/admission/i);
    expect(cluster?.howItWorks[0]?.description).toMatch(/record of intent/i);
    // The scheduler writes a binding and never speaks to the node it chose.
    expect(cluster?.howItWorks[1]?.description).toMatch(/binding/i);
    expect(cluster?.howItWorks[1]?.description).toMatch(/#041/);
    expect(cluster?.howItWorks[2]?.description).toMatch(/#024/);
    // Where the model stops: the control plane stops deciding, not running.
    expect(cluster?.howItWorks[3]?.description).toMatch(/fails static/i);
  });

  it("puts a ReplicaSet between the Deployment and every pod", () => {
    const deployment = conceptCards.find(
      ({ id }) => id === "kubernetes-deployment",
    );

    expect(deployment?.cardNumber).toBe("#043");
    expect(deployment?.type).toBe("K8S");
    // The thesis: it owns ReplicaSets, and a rollout is arithmetic on two of them.
    expect(deployment?.definition).toMatch(/never touches a pod/i);
    expect(deployment?.definition).toMatch(/replicasets?/i);
    expect(deployment?.keywords).toContain("replicaset");
    expect(deployment?.keywords).toContain("rollout");
    // One label keeps two revisions from adopting each other's pods.
    expect(deployment?.components[0]?.description).toMatch(/pod-template-hash/);
    expect(deployment?.components[0]?.description).toMatch(/selector/i);
    // The rollout is bounded by the two knobs and paced by Ready, not by time.
    expect(deployment?.components[1]?.description).toMatch(/maxSurge/);
    expect(deployment?.components[1]?.description).toMatch(/maxUnavailable/);
    expect(deployment?.components[1]?.description).toMatch(/#024/);
    // The history is the retained ReplicaSets, so undo reaches only as far as they do.
    expect(deployment?.components[2]?.description).toMatch(
      /revisionHistoryLimit/,
    );
    // A changed template makes a new ReplicaSet; a changed replica count makes none.
    expect(deployment?.howItWorks[0]?.description).toMatch(/zero/i);
    expect(deployment?.howItWorks[1]?.description).toMatch(/ready/i);
    // The classic stall: nothing rolls back on its own.
    expect(deployment?.howItWorks[2]?.description).toMatch(
      /progressDeadlineSeconds/,
    );
    // Where the model stops: undo goes forwards, and identity is not on offer.
    expect(deployment?.howItWorks[3]?.description).toMatch(/forwards/i);
    expect(deployment?.howItWorks[3]?.description).toMatch(/StatefulSet/);
    expect(deployment?.howItWorks[3]?.description).toMatch(/#042/);
  });

  it("makes the stateless instance disposable and names what leaks", () => {
    const stateless = conceptCards.find(
      ({ id }) => id === "aws-stateless-services",
    );

    expect(stateless?.cardNumber).toBe("#044");
    expect(stateless?.type).toBe("PLATFORM");
    // The thesis: the state did not vanish, it was moved somewhere that holds it.
    expect(stateless?.definition).toMatch(/disposable/i);
    expect(stateless?.definition).toMatch(/#045/);
    expect(stateless?.keywords).toContain("disposable");
    expect(stateless?.keywords).toContain("idempotency");
    // Where the state went: onto the request, or into a service built to keep it.
    expect(stateless?.components[0]?.description).toMatch(/#013/);
    expect(stateless?.components[0]?.description).toMatch(/system is not/i);
    // Identity is a count, so every way of losing an instance is one event.
    expect(stateless?.components[1]?.description).toMatch(/count, not a name/i);
    expect(stateless?.components[1]?.description).toMatch(
      /deregistration delay/i,
    );
    // The payload: nothing enforces statelessness, so the contract can leak.
    expect(stateless?.components[2]?.description).toMatch(/reused/i);
    expect(stateless?.components[2]?.description).toMatch(/\/tmp/);
    expect(stateless?.components[2]?.description).toMatch(/stickiness/i);
    // The balancer chooses freely because the answer does not depend on it.
    expect(stateless?.howItWorks[0]?.description).toMatch(/#027/);
    expect(stateless?.howItWorks[1]?.description).toMatch(/#013/);
    // Termination is not a special case; it is the ordinary case.
    expect(stateless?.howItWorks[2]?.description).toMatch(/no data/i);
    // Where the model stops: idempotency is the operation's, and the hard part moved.
    expect(stateless?.howItWorks[3]?.description).toMatch(/idempotent/i);
    expect(stateless?.howItWorks[3]?.description).toMatch(/#045/);
  });

  it("makes the stateful service a promotion rather than a replacement", () => {
    const stateful = conceptCards.find(
      ({ id }) => id === "aws-stateful-services",
    );

    expect(stateful?.cardNumber).toBe("#045");
    expect(stateful?.type).toBe("PLATFORM");
    // The thesis: identity outlives the process, so nothing can stand in for it.
    expect(stateful?.definition).toMatch(/promotion, not a replacement/i);
    expect(stateful?.definition).toMatch(/#044/);
    expect(stateful?.keywords).toContain("failover");
    expect(stateful?.keywords).toContain("replication lag");
    // What you address is a name, which is why recovery is restore-or-promote.
    expect(stateful?.components[0]?.description).toMatch(
      /a name, not a count/i,
    );
    expect(stateful?.components[0]?.description).toMatch(/#021/);
    // The payload: only one of the three moves adds write capacity.
    expect(stateful?.components[1]?.description).toMatch(/read replicas/i);
    expect(stateful?.components[1]?.description).toMatch(/lag/i);
    expect(stateful?.components[1]?.description).toMatch(/sharding/i);
    // An EBS volume cannot leave its AZ, and that shapes the tier above it.
    expect(stateful?.components[2]?.description).toMatch(
      /Availability Zone|AZ/,
    );
    expect(stateful?.components[2]?.description).toMatch(/#023/);
    // Durability is bought before the acknowledgement, and it is the latency.
    expect(stateful?.howItWorks[0]?.description).toMatch(/acknowledged/i);
    expect(stateful?.howItWorks[1]?.description).toMatch(/#044/);
    // Failover is not transparent: connections break and the app must reconnect.
    expect(stateful?.howItWorks[2]?.description).toMatch(/reconnect/i);
    // Where the model stops: the key is chosen before the data exists.
    expect(stateful?.howItWorks[3]?.description).toMatch(/hot partition/i);
    expect(stateful?.howItWorks[3]?.description).toMatch(/#044/);
  });

  it("makes the ReplicaSet\u2019s selector, rather than a list, what it owns", () => {
    const replicaSet = conceptCards.find(
      ({ id }) => id === "kubernetes-replicaset",
    );

    expect(replicaSet?.cardNumber).toBe("#046");
    expect(replicaSet?.type).toBe("K8S");
    // The thesis: no list is kept, so the count is recomputed from the selector.
    expect(replicaSet?.definition).toMatch(/keeps no list/i);
    expect(replicaSet?.definition).toMatch(/matches its selector/i);
    expect(replicaSet?.definition).toMatch(/ownerReference/);
    expect(replicaSet?.keywords).toContain("selector");
    expect(replicaSet?.keywords).toContain("adoption");
    // Matching labels and no controller is the whole of adoption.
    expect(replicaSet?.components[0]?.description).toMatch(/adopted/i);
    expect(replicaSet?.components[0]?.description).toMatch(/immutable/i);
    expect(replicaSet?.components[0]?.description).toMatch(/#043/);
    // The cascade is on the pod, and orphaning is what strips it.
    expect(replicaSet?.components[1]?.description).toMatch(
      /garbage collector/i,
    );
    expect(replicaSet?.components[1]?.description).toMatch(/orphan/i);
    expect(replicaSet?.components[1]?.description).toMatch(/overlapping/i);
    // Scaling down has an order, and one annotation to argue with it.
    expect(replicaSet?.components[2]?.description).toMatch(/pod-deletion-cost/);
    // The loop carries nothing between passes.
    expect(replicaSet?.howItWorks[0]?.description).toMatch(/#042/);
    expect(replicaSet?.howItWorks[0]?.description).toMatch(
      /nothing is carried over/i,
    );
    // Zero is a real answer, which is what an old revision is.
    expect(replicaSet?.howItWorks[1]?.description).toMatch(/#043/);
    // Relabelling keeps the evidence and still returns the pod.
    expect(replicaSet?.howItWorks[2]?.description).toMatch(/relabelled/i);
    // The payload: no rollout, and never an upper bound on the count.
    expect(replicaSet?.howItWorks[3]?.description).toMatch(/no rollout/i);
    expect(replicaSet?.howItWorks[3]?.description).toMatch(/deletionTimestamp/);
    expect(replicaSet?.howItWorks[3]?.description).toMatch(/#024/);
  });

  it("makes SAML a signed claim the browser carries between two strangers", () => {
    const saml = conceptCards.find(({ id }) => id === "saml");

    expect(saml?.cardNumber).toBe("#047");
    expect(saml?.type).toBe("SECURITY");
    // The thesis: the browser is the courier, so the assertion carries its own proof.
    expect(saml?.definition).toMatch(/browser/i);
    expect(saml?.definition).toMatch(/certificate/i);
    expect(saml?.keywords).toContain("assertion");
    expect(saml?.keywords).toContain("metadata");
    // Trust is imported ahead of time, which is what makes rotation hurt.
    expect(saml?.components[0]?.description).toMatch(/entityID/);
    expect(saml?.components[0]?.description).toMatch(/rotates/i);
    expect(saml?.components[0]?.description).toMatch(/#017/);
    // The assertion bounds itself in time and audience.
    expect(saml?.components[1]?.description).toMatch(/NotOnOrAfter/);
    expect(saml?.components[1]?.description).toMatch(/AudienceRestriction/);
    expect(saml?.components[1]?.description).toMatch(/#013/);
    // Only one binding has a back channel.
    expect(saml?.components[2]?.description).toMatch(/HTTP-POST/);
    expect(saml?.components[2]?.description).toMatch(/Artifact/);
    expect(saml?.components[2]?.description).toMatch(/RelayState/);
    expect(saml?.howItWorks[0]?.description).toMatch(/AuthnRequest/);
    expect(saml?.howItWorks[2]?.description).toMatch(/only courier/i);
    // The payload: verify the very node you read, and the request it answers.
    expect(saml?.howItWorks[3]?.description).toMatch(/signature wrapping/i);
    expect(saml?.howItWorks[3]?.description).toMatch(/InResponseTo/);
  });

  it("makes gRPC a local-looking call over one shared HTTP/2 connection", () => {
    const grpc = conceptCards.find(({ id }) => id === "grpc");

    expect(grpc?.cardNumber).toBe("#048");
    expect(grpc?.type).toBe("NETWORK");
    // The thesis: one contract, generated on both ends, multiplexed on one connection.
    expect(grpc?.definition).toMatch(/\.proto/);
    expect(grpc?.definition).toMatch(/HTTP\/2/);
    expect(grpc?.keywords).toContain("protobuf");
    expect(grpc?.keywords).toContain("streaming");
    // Field numbers are the wire format, which is what makes reuse dangerous.
    expect(grpc?.components[0]?.description).toMatch(/Field numbers/);
    // One long-lived connection defeats a connection-level balancer.
    expect(grpc?.components[1]?.description).toMatch(/#028/);
    expect(grpc?.components[2]?.description).toMatch(/bidirectional/i);
    expect(grpc?.howItWorks[1]?.description).toMatch(/grpc-timeout/);
    expect(grpc?.howItWorks[1]?.description).toMatch(/#008/);
    // The payload: the status rides in trailers, which a browser cannot read.
    expect(grpc?.howItWorks[3]?.description).toMatch(/grpc-status/);
    expect(grpc?.howItWorks[3]?.description).toMatch(/HTTP 200/);
    expect(grpc?.howItWorks[3]?.description).toMatch(/gRPC-Web/);
  });

  it("makes SSO one provider session that every app reuses", () => {
    const sso = conceptCards.find(({ id }) => id === "sso");

    expect(sso?.cardNumber).toBe("#049");
    expect(sso?.type).toBe("SECURITY");
    // The thesis: the provider's own session is what spares the second login.
    expect(sso?.definition).toMatch(/identity provider/);
    expect(sso?.definition).toMatch(/session/);
    expect(sso?.keywords).toContain("single sign-on");
    expect(sso?.keywords).toContain("single logout");
    expect(sso?.components[0]?.description).toMatch(/provider’s own domain/);
    // SSO is the pattern; the protocols that carry it have their own cards.
    expect(sso?.components[1]?.description).toMatch(/#047/);
    expect(sso?.components[1]?.description).toMatch(/#017/);
    expect(sso?.howItWorks[2]?.description).toMatch(/no prompt/);
    // The payload: revoking at the provider does not end live app sessions.
    expect(sso?.howItWorks[3]?.description).toMatch(/until it expires/);
  });

  it("makes high availability an uptime target that allows a brief failover", () => {
    const ha = conceptCards.find(({ id }) => id === "high-availability");

    expect(ha?.cardNumber).toBe("#050");
    expect(ha?.type).toBe("RELIABILITY");
    // The thesis: it is measured, and a short gap is part of the bargain.
    expect(ha?.definition).toMatch(/uptime/);
    expect(ha?.definition).toMatch(/99\.99%/);
    expect(ha?.definition).toMatch(/brief failover/);
    expect(ha?.keywords).toContain("Multi-AZ");
    expect(ha?.components[1]?.description).toMatch(/#027/);
    expect(ha?.components[2]?.description).toMatch(/synchronous standby/);
    // A failover moves the name, not the connections already open.
    expect(ha?.howItWorks[2]?.description).toMatch(/reconnect/);
    // The payload: the gap is the line between this and fault tolerance.
    expect(ha?.howItWorks[3]?.description).toMatch(/fault tolerance/);
  });

  it("sets fault tolerance above availability: nothing is seen to fail", () => {
    const ft = conceptCards.find(({ id }) => id === "fault-tolerance");

    expect(ft?.cardNumber).toBe("#051");
    expect(ft?.type).toBe("RELIABILITY");
    expect(ft?.definition).toMatch(/no visible interruption/);
    expect(ft?.definition).toMatch(/#050/);
    expect(ft?.keywords).toContain("quorum");
    // The copies are already working; there is nothing to wake.
    expect(ft?.components[0]?.description).toMatch(/no standby to wake/);
    expect(ft?.components[2]?.description).toMatch(/six copies in three/);
    expect(ft?.howItWorks[1]?.description).toMatch(/Four acknowledgements/);
    // The payload: tolerance belongs to a layer, not to the whole database.
    expect(ft?.howItWorks[3]?.description).toMatch(/still fails over/);
  });

  it("makes redundancy a question about what the copies still share", () => {
    const spare = conceptCards.find(({ id }) => id === "redundancy");

    expect(spare?.cardNumber).toBe("#052");
    expect(spare?.type).toBe("RELIABILITY");
    expect(spare?.definition).toMatch(/duplicates/);
    expect(spare?.definition).toMatch(/what breaks/);
    expect(spare?.keywords).toContain("single point of failure");
    expect(spare?.components[0]?.description).toMatch(/#033/);
    expect(spare?.components[1]?.description).toMatch(/headroom/);
    expect(spare?.components[2]?.description).toMatch(/untested standby/);
    // Two copies behind one dependency are still one point of failure.
    expect(spare?.howItWorks[2]?.description).toMatch(/share a dependency/);
    expect(spare?.howItWorks[3]?.description).toMatch(/on purpose/);
  });

  it("orders the recovery strategies from cheapest to fastest", () => {
    const dr = conceptCards.find(({ id }) => id === "disaster-recovery");

    expect(dr?.cardNumber).toBe("#053");
    expect(dr?.type).toBe("RELIABILITY");
    expect(dr?.definition).toMatch(/Four strategies/);
    expect(dr?.components.map(({ name }) => name).join(", ")).toMatch(
      /Backup & Restore.*Pilot Light.*Warm Standby.*Active\/Active/,
    );
    expect(dr?.components[0]?.description).toMatch(/cheapest and slowest/);
    expect(dr?.components[1]?.description).toMatch(/switched on first/);
    // Replication is not a backup: it copies the damage too.
    expect(dr?.howItWorks[1]?.description).toMatch(/copies corruption/);
    expect(dr?.howItWorks[3]?.description).toMatch(/restore test/);
  });

  it("keeps RTO and RPO apart: one is waiting, the other is losing", () => {
    const goals = conceptCards.find(({ id }) => id === "rto-rpo");

    expect(goals?.cardNumber).toBe("#054");
    expect(goals?.type).toBe("RELIABILITY");
    expect(goals?.definition).toMatch(/Recovery Time Objective.*down/);
    expect(goals?.definition).toMatch(/Recovery Point Objective.*data/);
    // They point opposite ways from the same moment.
    expect(goals?.components[0]?.description).toMatch(/forward/);
    expect(goals?.components[1]?.description).toMatch(/back/);
    expect(goals?.howItWorks[1]?.description).toMatch(/24 hours/);
    expect(goals?.howItWorks[2]?.description).toMatch(/#053/);
    expect(goals?.howItWorks[3]?.description).toMatch(/deciding to act/);
  });

  it("makes degradation a smaller service, not an error page", () => {
    const less = conceptCards.find(({ id }) => id === "graceful-degradation");

    expect(less?.cardNumber).toBe("#055");
    expect(less?.type).toBe("RELIABILITY");
    expect(less?.definition).toMatch(/reduced experience/);
    expect(less?.definition).toMatch(/error page/);
    expect(less?.keywords).toContain("circuit breaker");
    // Slow spreads further than dead.
    expect(less?.components[0]?.description).toMatch(/slow dependency/);
    expect(less?.components[1]?.description).toMatch(/trial request/);
    expect(less?.components[2]?.description).toMatch(/what just failed/);
    expect(less?.howItWorks[2]?.description).toMatch(/#019/);
    // The payload: a good fallback hides its own cause.
    expect(less?.howItWorks[3]?.description).toMatch(/hide a broken service/);
  });

  it("makes self-healing a replacement, never a cure", () => {
    const heal = conceptCards.find(({ id }) => id === "self-healing");

    expect(heal?.cardNumber).toBe("#056");
    expect(heal?.type).toBe("RELIABILITY");
    expect(heal?.definition).toMatch(/replaces it automatically/);
    expect(heal?.definition).toMatch(/does not fix the cause/);
    expect(heal?.components[0]?.name).toBe("Health check");
    expect(heal?.components[1]?.description).toMatch(/#046/);
    expect(heal?.components[2]?.description).toMatch(/#044/);
    // An EC2 status check cannot see a hung app.
    expect(heal?.howItWorks[0]?.description).toMatch(/load balancer health/);
    // The payload: the loop can bury the fault it keeps answering.
    expect(heal?.howItWorks[3]?.description).toMatch(/hides a recurring fault/);
  });

  it("measures blast radius by what is still shared", () => {
    const blast = conceptCards.find(({ id }) => id === "blast-radius");

    expect(blast?.cardNumber).toBe("#057");
    expect(blast?.type).toBe("RELIABILITY");
    expect(blast?.definition).toMatch(/how much breaks/);
    expect(blast?.components.map(({ name }) => name)).toEqual([
      "Account",
      "Cell",
      "Availability Zone",
    ]);
    expect(blast?.components[1]?.description).toMatch(/no state shared/);
    expect(blast?.howItWorks[0]?.description).toMatch(/#015/);
    expect(blast?.howItWorks[2]?.description).toMatch(/one cell or zone first/);
    // The payload: one common dependency joins the cells back up.
    expect(blast?.howItWorks[3]?.description).toMatch(/still shared/);
  });

  it("makes scalability about the part that fills up first", () => {
    const grow = conceptCards.find(({ id }) => id === "scalability");

    expect(grow?.cardNumber).toBe("#058");
    expect(grow?.type).toBe("SCALING");
    expect(grow?.definition).toMatch(/growing load by adding resources/);
    expect(grow?.components[0]?.description).toMatch(/fills up first/);
    expect(grow?.components[1]?.description).toMatch(/#044/);
    // Doubling the machines is the claim; sharing is why it falls short.
    expect(grow?.howItWorks[3]?.description).toMatch(/less than double/);
  });

  it("weighs a bigger machine against more machines", () => {
    const ways = conceptCards.find(
      ({ id }) => id === "vertical-vs-horizontal-scaling",
    );

    expect(ways?.cardNumber).toBe("#059");
    expect(ways?.type).toBe("SCALING");
    expect(ways?.definition).toMatch(/bigger machine.*more machines/);
    expect(ways?.definition).toMatch(/largest size/);
    expect(ways?.components[0]?.description).toMatch(/must stop first/);
    expect(ways?.components[2]?.description).toMatch(/replicas/);
    expect(ways?.howItWorks[2]?.description).toMatch(/#044.*#027/);
    expect(ways?.howItWorks[3]?.description).toMatch(/#057/);
  });

  it("makes elasticity scale back in as well as out", () => {
    const flex = conceptCards.find(({ id }) => id === "elasticity");

    expect(flex?.cardNumber).toBe("#060");
    expect(flex?.type).toBe("SCALING");
    expect(flex?.definition).toMatch(/out and back in/);
    expect(flex?.definition).toMatch(/#058/);
    expect(flex?.components[0]?.description).toMatch(/thermostat/);
    expect(flex?.components[2]?.description).toMatch(/daily and weekly/);
    expect(flex?.howItWorks[0]?.description).toMatch(/maximum/);
    expect(flex?.howItWorks[2]?.description).toMatch(/more gradually/);
  });

  it("sends traffic only to targets that pass their checks", () => {
    const fair = conceptCards.find(({ id }) => id === "load-balancing");

    expect(fair?.cardNumber).toBe("#061");
    expect(fair?.type).toBe("SCALING");
    expect(fair?.definition).toMatch(/healthy targets/);
    expect(fair?.components[1]?.description).toMatch(/Round robin/);
    expect(fair?.components[2]?.description).toMatch(/#027.*#028/);
    expect(fair?.howItWorks[2]?.description).toMatch(/room for its share/);
    expect(fair?.howItWorks[3]?.description).toMatch(/Sticky sessions/);
  });

  it("makes caching a trade of freshness for speed", () => {
    const copy = conceptCards.find(({ id }) => id === "caching");

    expect(copy?.cardNumber).toBe("#062");
    expect(copy?.type).toBe("SCALING");
    expect(copy?.definition).toMatch(/out of date/);
    expect(copy?.components[0]?.description).toMatch(/#002.*#019/);
    expect(copy?.components[2]?.description).toMatch(/staler data/);
    expect(copy?.howItWorks[1]?.description).toMatch(/On a miss/);
    expect(copy?.howItWorks[3]?.description).toMatch(/stampede/);
  });

  it("lets work wait when a consumer stops", () => {
    const loose = conceptCards.find(({ id }) => id === "loose-coupling");

    expect(loose?.cardNumber).toBe("#063");
    expect(loose?.type).toBe("SCALING");
    expect(loose?.definition).toMatch(/queues or events/);
    expect(loose?.components[0]?.description).toMatch(/processed and deleted/);
    expect(loose?.components[1]?.description).toMatch(/many subscribers/);
    expect(loose?.components[2]?.description).toMatch(/#018/);
    expect(loose?.howItWorks[1]?.description).toMatch(/14 days/);
    expect(loose?.howItWorks[3]?.description).toMatch(/idempotent/);
  });

  it("refuses work quickly instead of failing slowly", () => {
    const limit = conceptCards.find(
      ({ id }) => id === "backpressure-throttling",
    );

    expect(limit?.cardNumber).toBe("#064");
    expect(limit?.type).toBe("SCALING");
    expect(limit?.definition).toMatch(/slow down.*refuses/);
    expect(limit?.components[0]?.description).toMatch(/429 Too Many Requests/);
    expect(limit?.components[1]?.description).toMatch(/does not add capacity/);
    expect(limit?.components[2]?.description).toMatch(/#010/);
    expect(limit?.howItWorks[2]?.description).toMatch(/backoff and jitter/);
  });

  it("makes a repeat safe rather than forbidding it", () => {
    const blockPrinter = conceptCards.find(({ id }) => id === "idempotency");

    expect(blockPrinter?.cardNumber).toBe("#065");
    expect(blockPrinter?.type).toBe("DESIGN");
    expect(blockPrinter?.definition).toMatch(/twice.*same result.*once/);
    expect(blockPrinter?.components[0]?.description).toMatch(
      /same ID on every retry/,
    );
    expect(blockPrinter?.components[2]?.description).toMatch(/only one wins/);
    expect(blockPrinter?.howItWorks[2]?.description).toMatch(
      /not charged again/,
    );
    expect(blockPrinter?.howItWorks[3]?.description).toMatch(
      /#063.*more than once/,
    );
  });

  it("spaces retries out and only repeats what may pass", () => {
    const kiteLoft = conceptCards.find(
      ({ id }) => id === "retries-backoff-jitter",
    );

    expect(kiteLoft?.cardNumber).toBe("#066");
    expect(kiteLoft?.type).toBe("DESIGN");
    expect(kiteLoft?.definition).toMatch(/longer after each try.*random/);
    expect(kiteLoft?.components[0]?.description).toMatch(
      /doubles.*up to a cap/,
    );
    expect(kiteLoft?.components[1]?.description).toMatch(/come back together/);
    expect(kiteLoft?.howItWorks[0]?.description).toMatch(/#064.*403 will fail/);
    expect(kiteLoft?.howItWorks[2]?.description).toMatch(/one layer only/);
    expect(kiteLoft?.howItWorks[3]?.description).toMatch(/idempotent \(#065\)/);
  });

  it("fails fast while a dependency is down", () => {
    const tollGate = conceptCards.find(({ id }) => id === "circuit-breaker");

    expect(tollGate?.cardNumber).toBe("#067");
    expect(tollGate?.type).toBe("DESIGN");
    expect(tollGate?.definition).toMatch(/fails at once.*timeout/);
    expect(tollGate?.components[0]?.description).toMatch(
      /counts how many fail/,
    );
    expect(tollGate?.components[1]?.description).toMatch(/no traffic/);
    expect(tollGate?.components[2]?.description).toMatch(/trial calls/);
    expect(tollGate?.howItWorks[1]?.description).toMatch(/#055/);
    expect(tollGate?.howItWorks[3]?.description).toMatch(/#066.*alarm/);
  });

  it("weighs microservices against the network they add", () => {
    const greatHouse = conceptCards.find(
      ({ id }) => id === "microservices-vs-monolith",
    );

    expect(greatHouse?.cardNumber).toBe("#068");
    expect(greatHouse?.type).toBe("DESIGN");
    expect(greatHouse?.definition).toMatch(
      /deployed as a whole.*distributed system/,
    );
    expect(greatHouse?.components[0]?.description).toMatch(/in memory/);
    expect(greatHouse?.components[1]?.description).toMatch(/owns its data/);
    expect(greatHouse?.components[2]?.description).toMatch(/cross the network/);
    expect(greatHouse?.howItWorks[0]?.description).toMatch(/clear modules/);
    expect(greatHouse?.howItWorks[3]?.description).toMatch(
      /distributed monolith/,
    );
  });

  it("has services react to facts rather than orders", () => {
    const drumTower = conceptCards.find(
      ({ id }) => id === "event-driven-architecture",
    );

    expect(drumTower?.cardNumber).toBe("#069");
    expect(drumTower?.type).toBe("DESIGN");
    expect(drumTower?.definition).toMatch(/something happened.*react/);
    expect(drumTower?.components[0]?.description).toMatch(/past tense/);
    expect(drumTower?.components[1]?.description).toMatch(/24 hours/);
    expect(drumTower?.components[2]?.description).toMatch(/Step Functions/);
    expect(drumTower?.howItWorks[0]?.description).toMatch(/#063/);
    expect(drumTower?.howItWorks[2]?.description).toMatch(/no change/);
    expect(drumTower?.howItWorks[3]?.description).toMatch(/eventually.*#065/);
  });

  it("reads the twelve factors as habits of a good container", () => {
    const twelveDoors = conceptCards.find(
      ({ id }) => id === "twelve-factor-app",
    );

    expect(twelveDoors?.cardNumber).toBe("#070");
    expect(twelveDoors?.type).toBe("DESIGN");
    expect(twelveDoors?.definition).toMatch(/Twelve rules/);
    expect(twelveDoors?.components[0]?.description).toMatch(/out of the code/);
    expect(twelveDoors?.components[1]?.description).toMatch(/#044.*SIGTERM/);
    expect(twelveDoors?.components[2]?.description).toMatch(
      /same services and versions/,
    );
    expect(twelveDoors?.howItWorks[0]?.description).toMatch(/#022/);
    expect(twelveDoors?.howItWorks[2]?.description).toMatch(/30 seconds/);
    expect(twelveDoors?.howItWorks[3]?.description).toMatch(/standard output/);
  });

  it("sells serverless with its limits attached", () => {
    const cinema = conceptCards.find(({ id }) => id === "serverless");

    expect(cinema?.cardNumber).toBe("#071");
    expect(cinema?.type).toBe("COMPUTE");
    expect(cinema?.definition).toMatch(
      /provider runs the servers.*down to zero.*pay for what you use/,
    );
    expect(cinema?.components[0]?.description).toMatch(/still servers/);
    expect(cinema?.components[2]?.description).toMatch(/15-minute cap/);
    expect(cinema?.howItWorks[0]?.description).toMatch(/#014.*no compute cost/);
    expect(cinema?.howItWorks[2]?.description).toMatch(/#010/);
    expect(cinema?.howItWorks[3]?.description).toMatch(
      /billed even while idle/,
    );
  });

  it("orchestrates by keeping a declared state true", () => {
    const school = conceptCards.find(
      ({ id }) => id === "container-orchestration",
    );

    expect(school?.cardNumber).toBe("#072");
    expect(school?.type).toBe("COMPUTE");
    expect(school?.definition).toMatch(/declare what should run/);
    expect(school?.components[0]?.description).toMatch(/#022.*keep it true/);
    expect(school?.components[1]?.description).toMatch(
      /ECS.*EKS is managed Kubernetes \(#042\)/,
    );
    expect(school?.components[2]?.description).toMatch(
      /Fargate, where AWS supplies the machine/,
    );
    expect(school?.howItWorks[1]?.description).toMatch(
      /enough free CPU and memory/,
    );
    expect(school?.howItWorks[3]?.description).toMatch(/replacement elsewhere/);
  });

  it("replaces immutable servers instead of patching them", () => {
    const museum = conceptCards.find(
      ({ id }) => id === "immutable-infrastructure",
    );

    expect(museum?.cardNumber).toBe("#073");
    expect(museum?.type).toBe("COMPUTE");
    expect(museum?.definition).toMatch(
      /never changed once it is running.*new image.*retire the old/,
    );
    expect(museum?.components[0]?.description).toMatch(
      /EC2 Image Builder or Packer/,
    );
    expect(museum?.components[1]?.description).toMatch(
      /by hand.*slightly different/,
    );
    expect(museum?.components[2]?.description).toMatch(/#045/);
    expect(museum?.howItWorks[2]?.description).toMatch(/instance refresh/);
    expect(museum?.howItWorks[3]?.description).toMatch(/last good image/);
  });

  it("tells pets from cattle by what losing one costs", () => {
    const cattleMarket = conceptCards.find(({ id }) => id === "pets-vs-cattle");

    expect(cattleMarket?.cardNumber).toBe("#074");
    expect(cattleMarket?.type).toBe("COMPUTE");
    expect(cattleMarket?.definition).toMatch(/nursed back.*simply replaced/);
    expect(cattleMarket?.components[0]?.description).toMatch(/by hand/);
    expect(cattleMarket?.components[1]?.description).toMatch(
      /#073.*expected to fail/,
    );
    expect(cattleMarket?.components[2]?.description).toMatch(/#045/);
    expect(cattleMarket?.howItWorks[2]?.description).toMatch(
      /Auto Scaling group.*#056/,
    );
    expect(cattleMarket?.howItWorks[3]?.description).toMatch(/on purpose/);
  });

  it("keeps two versions working side by side", () => {
    const card = conceptCards.find(
      ({ id }) => id === "zero-downtime-deployment",
    );

    expect(card?.cardNumber).toBe("#075");
    expect(card?.type).toBe("RELEASE");
    expect(card?.definition).toMatch(/side by side.*other’s data/);
    expect(card?.components[0]?.description).toMatch(/minimum healthy percent/);
    expect(card?.components[1]?.description).toMatch(/#061.*#024/);
    expect(card?.components[2]?.description).toMatch(/expand and contract/);
    expect(card?.howItWorks[0]?.description).toMatch(/keep the old one/);
    expect(card?.howItWorks[3]?.description).toMatch(/drop the old column/);
  });

  it("drains, asks, and only then kills", () => {
    const card = conceptCards.find(({ id }) => id === "graceful-shutdown");

    expect(card?.cardNumber).toBe("#076");
    expect(card?.type).toBe("RELEASE");
    expect(card?.definition).toMatch(/no new requests.*in flight/);
    expect(card?.components[0]?.description).toMatch(/300 seconds/);
    expect(card?.components[1]?.description).toMatch(/asks a process to stop/);
    expect(card?.components[2]?.description).toMatch(
      /cannot be caught.*30 seconds.*stopTimeout/,
    );
    expect(card?.howItWorks[1]?.description).toMatch(/SIGTERM/);
    expect(card?.howItWorks[3]?.description).toMatch(
      /terminationGracePeriodSeconds/,
    );
  });

  it("weighs four ways to move traffic", () => {
    const card = conceptCards.find(({ id }) => id === "deployment-strategies");

    expect(card?.cardNumber).toBe("#077");
    expect(card?.type).toBe("RELEASE");
    expect(card?.definition).toMatch(/speed and cost.*bad release/);
    expect(card?.components[0]?.description).toMatch(/in batches/);
    expect(card?.components[1]?.description).toMatch(
      /second environment.*pay for both/,
    );
    expect(card?.components[2]?.description).toMatch(
      /small share.*equal steps/,
    );
    expect(card?.howItWorks[2]?.description).toMatch(/bake/);
    expect(card?.howItWorks[3]?.description).toMatch(
      /ECS offers all four.*Lambda alias/,
    );
  });

  it("tells deploying from releasing", () => {
    const card = conceptCards.find(({ id }) => id === "feature-flags");

    expect(card?.cardNumber).toBe("#078");
    expect(card?.type).toBe("RELEASE");
    expect(card?.definition).toMatch(
      /deploying from releasing.*without a new deployment/,
    );
    expect(card?.components[0]?.description).toMatch(/same build/);
    expect(card?.components[1]?.description).toMatch(/same side/);
    expect(card?.components[2]?.description).toMatch(/AppConfig.*alarm/);
    expect(card?.howItWorks[2]?.description).toMatch(/no rollback/);
    expect(card?.howItWorks[3]?.description).toMatch(/delete the flag/);
  });

  it("plans the way back before the release", () => {
    const card = conceptCards.find(({ id }) => id === "rollback-strategy");

    expect(card?.cardNumber).toBe("#079");
    expect(card?.type).toBe("RELEASE");
    expect(card?.definition).toMatch(/before you deploy.*cannot be undone/);
    expect(card?.components[0]?.description).toMatch(/overwritten/);
    expect(card?.components[1]?.description).toMatch(/ECS and CodeDeploy/);
    expect(card?.components[2]?.description).toMatch(/data does not/);
    expect(card?.howItWorks[0]?.description).toMatch(/#075/);
    expect(card?.howItWorks[2]?.description).toMatch(
      /traffic back first.*#077/,
    );
    expect(card?.howItWorks[3]?.description).toMatch(/roll forward/);
  });

  it("carries one artifact from commit to production", () => {
    const card = conceptCards.find(({ id }) => id === "ci-cd");

    expect(card?.cardNumber).toBe("#080");
    expect(card?.type).toBe("RELEASE");
    expect(card?.definition).toMatch(/from a commit to production/);
    expect(card?.components[1]?.description).toMatch(
      /person approves.*goes live/,
    );
    expect(card?.components[2]?.description).toMatch(
      /built once.*what you tested is what runs/,
    );
    expect(card?.howItWorks[2]?.description).toMatch(
      /OIDC token \(#017\).*no access key/,
    );
    expect(card?.howItWorks[3]?.description).toMatch(
      /#077.*failed stage stops/,
    );
  });

  it("makes Git the only word on what runs", () => {
    const card = conceptCards.find(({ id }) => id === "gitops");

    expect(card?.cardNumber).toBe("#081");
    expect(card?.type).toBe("RELEASE");
    expect(card?.definition).toMatch(/desired state.*in Git.*pulls that state/);
    expect(card?.components[1]?.description).toMatch(
      /Argo CD or Flux.*no cluster credentials/,
    );
    expect(card?.components[2]?.description).toMatch(/drift.*put back/);
    expect(card?.howItWorks[1]?.description).toMatch(/merge is the deployment/);
    expect(card?.howItWorks[2]?.description).toMatch(/#043/);
    expect(card?.howItWorks[3]?.description).toMatch(/revert the commit/);
  });

  it("plans infrastructure from files before it changes anything", () => {
    const card = conceptCards.find(({ id }) => id === "infrastructure-as-code");

    expect(card?.cardNumber).toBe("#082");
    expect(card?.type).toBe("OPS");
    expect(card?.definition).toMatch(/in files.*rebuilt/);
    expect(card?.components[0]?.description).toMatch(/declare the end state/);
    expect(card?.components[1]?.description).toMatch(/CDK generates.*#023/);
    expect(card?.components[2]?.description).toMatch(/by hand/);
    expect(card?.howItWorks[1]?.description).toMatch(/#080.*plan.*change set/);
    expect(card?.howItWorks[2]?.description).toMatch(/before you approve/);
  });

  it("joins metrics, logs and traces with one ID", () => {
    const card = conceptCards.find(({ id }) => id === "observability");

    expect(card?.cardNumber).toBe("#083");
    expect(card?.type).toBe("OPS");
    expect(card?.definition).toMatch(/new questions.*shared ID/);
    expect(card?.components.map(({ name }) => name)).toEqual([
      "Metrics",
      "Logs",
      "Traces",
    ]);
    expect(card?.components[0]?.description).toMatch(/#025/);
    expect(card?.components[2]?.description).toMatch(/OpenTelemetry.*X-Ray/);
    expect(card?.howItWorks[1]?.description).toMatch(/trace ID.*log line/);
  });

  it("spends an error budget rather than chase 100%", () => {
    const card = conceptCards.find(({ id }) => id === "slo-error-budget");

    expect(card?.cardNumber).toBe("#084");
    expect(card?.type).toBe("OPS");
    expect(card?.definition).toMatch(/SLO.*SLI.*error budget/);
    // 0.1% of 30 days.
    expect(Math.floor(30 * 24 * 60 * 0.001)).toBe(43);
    expect(card?.components[1]?.description).toMatch(/99\.9%.*43 minutes/);
    expect(card?.components[2]?.description).toMatch(/looser than the SLO/);
    expect(card?.howItWorks[2]?.description).toMatch(/at 10.*three days/);
    expect(card?.howItWorks[3]?.description).toMatch(/Budget gone/);
  });

  it("pages on symptoms and leaves causes to a dashboard", () => {
    const card = conceptCards.find(({ id }) => id === "monitoring-vs-alerting");

    expect(card?.cardNumber).toBe("#085");
    expect(card?.type).toBe("OPS");
    expect(card?.definition).toMatch(/interrupts a person.*users are hurt/);
    expect(card?.components[0]?.description).toMatch(/Page on these/);
    expect(card?.components[1]?.description).toMatch(
      /dashboard or in a ticket/,
    );
    expect(card?.howItWorks[1]?.description).toMatch(/#084.*long and a short/);
    expect(card?.howItWorks[3]?.description).toMatch(/runbook/);
  });

  it("stops the harm first and blames nobody after", () => {
    const card = conceptCards.find(({ id }) => id === "incident-management");

    expect(card?.cardNumber).toBe("#086");
    expect(card?.type).toBe("OPS");
    expect(card?.definition).toMatch(/harm stopped first.*not a person/);
    expect(card?.components[0]?.description).toMatch(/One person decides/);
    expect(card?.components[2]?.description).toMatch(/not who made it/);
    expect(card?.howItWorks[0]?.description).toMatch(/#085/);
    expect(card?.howItWorks[1]?.description).toMatch(
      /before you find the cause.*#079.*#078/,
    );
  });

  it("breaks things on purpose, with a way to stop", () => {
    const card = conceptCards.find(({ id }) => id === "chaos-engineering");

    expect(card?.cardNumber).toBe("#087");
    expect(card?.type).toBe("OPS");
    expect(card?.definition).toMatch(/on purpose.*controlled experiment/);
    expect(card?.components[1]?.description).toMatch(/#057.*small/);
    expect(card?.components[2]?.description).toMatch(/alarm can stop/);
    expect(card?.howItWorks[0]?.description).toMatch(/hypothesis/);
    expect(card?.howItWorks[1]?.description).toMatch(/stop condition/);
    expect(card?.howItWorks[2]?.description).toMatch(/#085/);
  });

  it("splits the work between AWS and you", () => {
    const card = conceptCards.find(
      ({ id }) => id === "shared-responsibility-model",
    );

    expect(card?.cardNumber).toBe("#088");
    expect(card?.type).toBe("SECURITY");
    expect(card?.definition).toMatch(
      /AWS secures the cloud.*You secure what you put in it/,
    );
    expect(card?.components[2]?.description).toMatch(
      /EC2 you patch.*RDS AWS does/,
    );
    expect(card?.components[2]?.description).toMatch(
      /Data and access stay yours/,
    );
  });

  it("grants what the job needs and no more", () => {
    const card = conceptCards.find(({ id }) => id === "least-privilege");

    expect(card?.cardNumber).toBe("#089");
    expect(card?.type).toBe("SECURITY");
    expect(card?.definition).toMatch(
      /only the access its job needs, for only as long/,
    );
    expect(card?.components[0]?.description).toMatch(
      /explicit deny beats any allow/,
    );
    expect(card?.howItWorks[0]?.description).toMatch(/Start with no access/);
    expect(card?.howItWorks[3]?.description).toMatch(/unused/);
  });

  it("stacks layers that fail one at a time", () => {
    const card = conceptCards.find(({ id }) => id === "defense-in-depth");

    expect(card?.cardNumber).toBe("#090");
    expect(card?.type).toBe("SECURITY");
    expect(card?.definition).toMatch(
      /several independent layers.*next still stands/,
    );
    expect(card?.components[0]?.description).toMatch(/#037.*#036/);
    expect(card?.components[1]?.description).toMatch(/SCPs.*#016/);
    expect(card?.howItWorks[2]?.description).toMatch(/independent/);
  });

  it("covers data that sits and data that moves", () => {
    const card = conceptCards.find(
      ({ id }) => id === "encryption-at-rest-in-transit",
    );

    expect(card?.cardNumber).toBe("#091");
    expect(card?.type).toBe("SECURITY");
    expect(card?.definition).toMatch(/At rest.*In transit/);
    expect(card?.components[1]?.description).toMatch(/#008/);
    expect(card?.components[2]?.description).toMatch(/KMS keeps the main key/);
    expect(card?.howItWorks[0]?.description).toMatch(/data key.*two copies/);
  });

  it("keeps secrets out of code", () => {
    const card = conceptCards.find(({ id }) => id === "secrets-management");

    expect(card?.cardNumber).toBe("#092");
    expect(card?.type).toBe("SECURITY");
    expect(card?.definition).toMatch(/out of code.*when they run/);
    expect(card?.components[0]?.description).toMatch(/#091.*rotate/);
    expect(card?.components[2]?.description).toMatch(/#015.*#017/);
    expect(card?.howItWorks[1]?.description).toMatch(/#089/);
    expect(card?.howItWorks[3]?.description).toMatch(/replace it at once/);
  });

  it("trusts no request for where it comes from", () => {
    const card = conceptCards.find(({ id }) => id === "zero-trust");

    expect(card?.cardNumber).toBe("#093");
    expect(card?.type).toBe("SECURITY");
    expect(card?.definition).toMatch(
      /no request is trusted because of where it comes from/,
    );
    expect(card?.components[1]?.description).toMatch(/#049.*mutual TLS/);
    expect(card?.components[2]?.description).toMatch(/#036.*#090/);
    expect(card?.howItWorks[1]?.description).toMatch(/every request/);
  });

  it("separates accounts under shared rules", () => {
    const card = conceptCards.find(({ id }) => id === "multi-account-strategy");

    expect(card?.cardNumber).toBe("#094");
    expect(card?.type).toBe("SECURITY");
    expect(card?.definition).toMatch(/own AWS account.*shared rules/);
    expect(card?.components[1]?.description).toMatch(/never grant access/);
    expect(card?.components[2]?.description).toMatch(
      /prevent a mistake or detect it/,
    );
    expect(card?.howItWorks[1]?.description).toMatch(/#057/);
  });

  it("rests a design review on six pillars", () => {
    const card = conceptCards.find(
      ({ id }) => id === "well-architected-framework",
    );

    expect(card?.cardNumber).toBe("#095");
    expect(card?.type).toBe("DESIGN");
    expect(card?.definition).toMatch(/six pillars/);
    for (const pillar of [
      "operational excellence",
      "security",
      "reliability",
      "performance efficiency",
      "cost optimization",
      "sustainability",
    ]) {
      expect(card?.components[0]?.description.toLowerCase()).toContain(pillar);
    }
    expect(card?.howItWorks[1]?.description).toMatch(/not an audit/);
    expect(card?.howItWorks[2]?.description).toMatch(/#050/);
  });

  it("tells the zones that fail apart from the edge that answers", () => {
    const card = conceptCards.find(
      ({ id }) => id === "regions-azs-edge-locations",
    );

    expect(card?.cardNumber).toBe("#096");
    expect(card?.type).toBe("NETWORK");
    expect(card?.definition).toMatch(/fail separately.*close to users/);
    expect(card?.components[1]?.description).toMatch(/own power and network/);
    expect(card?.components[2]?.description).toMatch(/#002.*#006/);
    expect(card?.howItWorks[1]?.description).toMatch(/at least two.*#050/);
    expect(card?.howItWorks[3]?.description).toMatch(/second Region.*#053/);
  });

  it("answers a name with a place that works", () => {
    const card = conceptCards.find(
      ({ id }) => id === "route-53-routing-failover",
    );

    expect(card?.cardNumber).toBe("#097");
    expect(card?.type).toBe("NETWORK");
    expect(card?.definition).toMatch(/health, distance or share of traffic/);
    expect(card?.components[0]?.description).toMatch(/active-passive/);
    expect(card?.components[2]?.description).toMatch(/#077/);
    expect(card?.howItWorks[1]?.description).toMatch(
      /always counts as healthy/,
    );
    expect(card?.howItWorks[2]?.description).toMatch(/TTL.*#006/);
    expect(card?.howItWorks[3]?.description).toMatch(
      /every record is unhealthy.*still answers/,
    );
  });

  it("right-sizes before it commits", () => {
    const card = conceptCards.find(({ id }) => id === "cost-optimization");

    expect(card?.cardNumber).toBe("#098");
    expect(card?.type).toBe("DESIGN");
    expect(card?.definition).toMatch(/FinOps.*own that number/);
    expect(card?.components[1]?.description).toMatch(/one or three years/);
    expect(card?.components[2]?.description).toMatch(/two minutes’ notice/);
    expect(card?.howItWorks[0]?.description).toMatch(/Tag.*owner/);
    expect(card?.howItWorks[2]?.description).toMatch(/only then commit/);
    expect(card?.howItWorks[3]?.description).toMatch(/lifecycle policies/);
  });

  it("buys no more recovery than the business needs", () => {
    const card = conceptCards.find(
      ({ id }) => id === "pay-as-you-go-trade-offs",
    );

    expect(card?.cardNumber).toBe("#099");
    expect(card?.type).toBe("DESIGN");
    expect(card?.definition).toMatch(/spare copy.*on the bill/);
    expect(card?.components[1]?.description).toMatch(/doubles.*#050/);
    expect(card?.components[2]?.description).toMatch(/#053.*costs more/);
    expect(card?.howItWorks[0]?.description).toMatch(/RTO and RPO.*#054/);
    expect(card?.howItWorks[1]?.description).toMatch(/take the cheapest/);
  });
});
