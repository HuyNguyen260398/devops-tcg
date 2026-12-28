import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { openCity, visibleBuilding } from "./city";

// The second city, which only an address with ?aws=1 leads to.

const secondCity = (page: Page) =>
  page.getByRole("application", { name: "Cloud City map" });
const goThere = async (page: Page) => {
  await page.getByRole("button", { name: "Go to Cloud City" }).click();
  const map = secondCity(page);
  await expect(map).toBeVisible({ timeout: 60_000 });
  await expect(map.locator("[data-building]")).toHaveCount(282);
  return map;
};

test("asks for nothing of the second city without ?aws=1", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  await openCity(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));

  expect(asked.length).toBeGreaterThan(5);
  expect(
    asked.filter((path) => /town-aws|\/aws\.[^/]*\.model|\/towns\//.test(path)),
  ).toEqual([]);
  await expect(page.getByRole("button", { name: /^Go to/ })).toHaveCount(0);
});

test("travels there, opens a service and goes back to a building", async ({
  page,
}) => {
  await openCity(page, "/?aws=1");
  const map = await goThere(page);
  await expect(page.getByText("Arrived in Cloud City.")).toBeAttached();
  await expect(page.locator(".city-avatar")).toHaveAttribute(
    "data-tile",
    "106,15",
  );

  // Zoomed in, so there is a whole building to put a finger on.
  for (let i = 0; i < 2; i += 1)
    await page.getByRole("button", { name: "Zoom in" }).click();
  await page.waitForTimeout(700);
  const building = await visibleBuilding(page);
  const name = (await building.getAttribute("aria-label")) ?? "";
  const door = (await building.getAttribute("data-door")) ?? "none";
  await building.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("article", { name, exact: true })).toBeVisible();
  await expect(page.locator(".city-avatar")).toHaveAttribute(
    "data-tile",
    door,
    { timeout: 30_000 },
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("article")).toHaveCount(0);
  await expect(map.locator(":focus")).toHaveCount(1);

  await page.getByRole("button", { name: "Go to DevOps City" }).click();
  const home = page.getByRole("application", { name: "DevOps City map" });
  await expect(home).toBeVisible();
  await home.getByRole("button", { name: "DNS" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
  await expect(page).toHaveURL(/\/b\/dns\/$/);
});

test("finds a service from the first city's list", async ({ page }) => {
  await openCity(page, "/?aws=1");
  await page.getByRole("button", { name: "All buildings" }).click();
  await page.getByRole("button", { name: "Cloud City", exact: true }).click();
  await page.getByRole("searchbox").fill("s3");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("article", { name: "S3", exact: true }),
  ).toBeVisible({ timeout: 60_000 });
  await expect(secondCity(page)).toBeVisible();
});

test("the second city has no serious accessibility violations", async ({
  page,
}) => {
  await openCity(page, "/?aws=1");
  await goThere(page);
  await page.waitForTimeout(600);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations
      .filter(({ impact }) => impact === "serious" || impact === "critical")
      .map(
        ({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(" | ")}`,
      ),
  ).toEqual([]);
});

test("a second visit works offline", async ({ page, context }) => {
  test.skip(
    test.info().project.name !== "chromium",
    "service worker behaviour is checked once, on desktop Chromium",
  );
  await openCity(page, "/?aws=1");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  // The worker keeps what is fetched after it has taken over.
  await page.reload();
  await goThere(page);
  await page.waitForLoadState("networkidle");

  await context.setOffline(true);
  await page.reload();
  const map = await goThere(page);
  // A picture comes from the worker too.
  const picture = await map
    .locator("[data-building] image")
    .first()
    .getAttribute("href");
  expect(
    await page.evaluate(async (url) => (await fetch(url!)).ok, picture),
  ).toBe(true);
  await context.setOffline(false);
});
