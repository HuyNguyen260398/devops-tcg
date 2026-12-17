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
  await expect(
    map.locator('[data-feature="harbour-bay"] .harbour-water'),
  ).toHaveCount(2);
});

const VILLAGE = ["container", "aws-lambda", "lambda-throttle"];

test("draws every village building on its market square", async ({ page }) => {
  const map = await openCity(page, "/b/container/");

  for (const id of VILLAGE) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
  await expect(
    map.locator('[data-feature="village-market"] .village-square'),
  ).toHaveCount(1);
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

test("draws every quay building beside its canal", async ({ page }) => {
  const map = await openCity(page, "/b/nginx/");

  for (const id of QUAY) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
  await expect(
    map.locator('[data-feature="quay-canal"] .quay-water'),
  ).toHaveCount(1);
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

test("draws every relay building along its caravan road", async ({ page }) => {
  const map = await openCity(page, "/b/dns/");

  for (const id of RELAY) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
  await expect(
    map.locator('[data-feature="relay-road"] .relay-road'),
  ).toHaveCount(1);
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

test("draws every medina building inside its wall", async ({ page }) => {
  const map = await openCity(page, "/b/aws-vpc/");

  for (const id of MEDINA) {
    const parts = await map
      .locator(`[data-building="${id}"] .building-art *`)
      .count();
    expect(parts, id).toBeGreaterThan(12);
  }
  await expect(
    map.locator('[data-feature="medina-wall"] .medina-square'),
  ).toHaveCount(1);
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
