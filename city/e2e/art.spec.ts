import { expect, test } from "@playwright/test";
import { openCity } from "./city";

const HARBOUR = [
  "kubernetes-cluster",
  "kubernetes-node",
  "kubernetes-pod",
  "kubernetes-replicaset",
  "kubernetes-deployment",
];

test("draws every harbour building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/kubernetes-cluster/");

  for (const id of HARBOUR) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const VILLAGE = ["container", "aws-lambda", "lambda-throttle"];

test("draws every village building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/container/");

  for (const id of VILLAGE) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const QUAY = [
  "nginx",
  "kafka",
  "redis",
  "redis-cluster",
  "terraform-state",
  "prometheus",
  "prometheus-federation",
  "aws-stateless-services",
  "aws-stateful-services",
];

test("draws every quay building rather than a grey block", async ({ page }) => {
  const map = await openCity(page, "/b/nginx/");

  for (const id of QUAY) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const RELAY = [
  "dns",
  "proxy",
  "reverse-proxy",
  "cdn",
  "osi-model",
  "tcp",
  "udp",
  "grpc",
];

test("draws every relay building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/dns/");

  for (const id of RELAY) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const MEDINA = [
  "aws-vpc",
  "aws-cidr",
  "aws-subnet",
  "aws-route-table",
  "aws-internet-gateway",
  "aws-nat-gateway",
  "aws-vpc-endpoint",
  "aws-transit-gateway",
  "aws-alb",
  "aws-nlb",
];

test("draws every medina building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/aws-vpc/");

  for (const id of MEDINA) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const CASTLE = [
  "ssl",
  "tls",
  "public-ca",
  "private-ca",
  "ssh",
  "jwt",
  "oidc",
  "saml",
  "sso",
  "aws-iam-role",
  "aws-iam-policy",
  "rbac",
  "aws-security-group",
  "aws-network-acl",
];

test("draws every castle building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/public-ca/");

  for (const id of CASTLE) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const ALPINE = [
  "high-availability",
  "fault-tolerance",
  "redundancy",
  "disaster-recovery",
  "rto-rpo",
  "graceful-degradation",
  "self-healing",
  "blast-radius",
];

test("draws every alpine building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/high-availability/");

  for (const id of ALPINE) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const AQUEDUCT = [
  "scalability",
  "vertical-vs-horizontal-scaling",
  "elasticity",
  "load-balancing",
  "caching",
  "loose-coupling",
  "backpressure-throttling",
];

test("draws every aqueduct building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/scalability/");

  for (const id of AQUEDUCT) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const HAVELI = [
  "idempotency",
  "retries-backoff-jitter",
  "circuit-breaker",
  "microservices-vs-monolith",
  "event-driven-architecture",
  "twelve-factor-app",
];

test("draws every haveli building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/idempotency/");

  for (const id of HAVELI) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const WORLD = [
  "serverless",
  "container-orchestration",
  "immutable-infrastructure",
  "pets-vs-cattle",
];

test("draws every World Street building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/serverless/");

  for (const id of WORLD) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const RAILWAY = [
  "zero-downtime-deployment",
  "graceful-shutdown",
  "deployment-strategies",
  "feature-flags",
  "rollback-strategy",
  "ci-cd",
  "gitops",
];

test("draws every Station Street building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/zero-downtime-deployment/");

  for (const id of RAILWAY) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const JOSEON = [
  "infrastructure-as-code",
  "observability",
  "slo-error-budget",
  "monitoring-vs-alerting",
  "incident-management",
  "chaos-engineering",
];

test("draws every Beacon Street building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/infrastructure-as-code/");

  for (const id of JOSEON) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const WATCH = [
  "shared-responsibility-model",
  "least-privilege",
  "defense-in-depth",
  "encryption-at-rest-in-transit",
  "secrets-management",
  "zero-trust",
  "multi-account-strategy",
];

test("draws every Watch Corners building rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/shared-responsibility-model/");

  for (const id of WATCH) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

const CROSSROADS = [
  "regions-azs-edge-locations",
  "route-53-routing-failover",
  "cost-optimization",
  "pay-as-you-go-trade-offs",
];

test("draws the Crossroads buildings rather than grey blocks", async ({
  page,
}) => {
  const map = await openCity(page, "/b/regions-azs-edge-locations/");

  for (const id of CROSSROADS) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
});

test("leaves no grey building anywhere in the city", async ({ page }) => {
  const map = await openCity(page);

  await expect(map.locator("[data-building] .building-art")).not.toHaveCount(0);
  await expect(map.locator("[data-building] .roof")).toHaveCount(0);
});

test("hides small detail when the whole city is in view", async ({ page }) => {
  const map = await openCity(page);
  const detail = map
    .locator('[data-building="kubernetes-node"] .detail')
    .first();

  await page.getByRole("button", { name: "Show the whole city" }).click();
  await expect(map.locator(".city-world")).toHaveAttribute(
    "data-zoom-band",
    "far",
  );
  await expect(detail).toBeHidden();

  await openCity(page, "/b/kubernetes-node/");
  await expect(map.locator(".city-world")).not.toHaveAttribute(
    "data-zoom-band",
    "far",
  );
  await expect(detail).toBeVisible();
});

test("keeps a drawn building's name and keyboard behaviour", async ({
  page,
}) => {
  const map = await openCity(page);
  const pod = map.getByRole("button", { name: "Kubernetes Pod", exact: true });

  await pod.focus();
  await page.keyboard.press("Enter");
  await expect(pod).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/\/b\/kubernetes-pod\/$/);
});

test("turns the windmill's sails about their hub", async ({ page }) => {
  const map = await openCity(page, "/b/prometheus/");
  const sails = map.locator('[data-building="prometheus"] .windmill-sails');
  const turn = () => sails.evaluate((el) => getComputedStyle(el).transform);
  const hub = async () => {
    const [x, y] = (await sails.getAttribute("data-hub"))!
      .split(",")
      .map(Number);
    const box = await sails.evaluate((el) => {
      const b = (el as SVGGraphicsElement).getBBox();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    });
    return Math.hypot(box.x - x, box.y - y);
  };

  expect(await hub()).toBeLessThan(1.5);
  const first = await turn();
  await page.waitForTimeout(400);
  expect(await turn()).not.toBe(first);
});

test("holds the windmill still under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const map = await openCity(page, "/b/prometheus/");
  const sails = map.locator('[data-building="prometheus"] .windmill-sails');

  expect(await sails.evaluate((el) => getComputedStyle(el).animationName)).toBe(
    "none",
  );
});

test("draws the Cornerstone church rather than a grey block", async ({
  page,
}) => {
  const map = await openCity(page, "/b/well-architected-framework/");

  const parts = await map
    .locator('[data-building="well-architected-framework"] .building-art *')
    .count();
  expect(parts).toBeGreaterThan(12);
});
