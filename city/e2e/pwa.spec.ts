import { expect, test, type Page } from "@playwright/test";
import { conceptCards } from "@devops/concepts";
import { openCity } from "./city";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium",
    "service worker behaviour is checked once, on desktop Chromium",
  );
});

// The worker precaches the export while it installs and claims the page when
// it activates; only then is the city readable offline.
const installed = async (page: Page) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller !== null),
    )
    .toBe(true);
};

test("links a manifest whose icons all load", async ({ page, request }) => {
  await openCity(page);

  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(href).toBe("/manifest.webmanifest");

  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({
    short_name: "DevOps City",
    display: "standalone",
    start_url: "/",
  });

  for (const icon of manifest.icons as { src: string; type: string }[]) {
    const response = await request.get(icon.src);
    expect(response.ok(), icon.src).toBe(true);
    expect(response.headers()["content-type"]).toContain(icon.type);
  }

  const apple = await page
    .locator('link[rel="apple-touch-icon"]')
    .getAttribute("href");
  expect((await request.get(apple!)).ok()).toBe(true);
});

test("keeps the whole map explorable offline once installed", async ({
  page,
  context,
}) => {
  const map = await openCity(page);
  await installed(page);

  await context.setOffline(true);
  await page.reload();

  await expect(map.locator("[data-building]")).toHaveCount(conceptCards.length);
  await map.getByRole("button", { name: "DNS" }).focus();
  await page.keyboard.press("Enter");

  // The sketch is precached too, so the card reads more in full.
  const panel = page.getByRole("article", { name: "DNS" });
  await panel.getByRole("button", { name: "Read more" }).click();
  const sketch = panel.locator(".sketch-plate img");
  await expect
    .poll(() =>
      sketch.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);

  await context.setOffline(false);
});

test("opens a building's own link offline", async ({ page, context }) => {
  await openCity(page);
  await installed(page);

  await context.setOffline(true);
  await openCity(page, "/b/kubernetes-pod/");

  await expect(
    page.getByRole("article", { name: "Kubernetes Pod" }),
  ).toBeVisible();

  await context.setOffline(false);
});
