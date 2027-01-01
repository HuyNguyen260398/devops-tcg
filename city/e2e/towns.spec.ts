import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { cameraOf, inDepth, openCity, settled, visibleBuilding } from "./city";

// The second city, across the desert from the first.

const secondCity = (page: Page) =>
  page.getByRole("application", { name: "Cloud City map" });
const goThere = async (page: Page) => {
  await page.getByRole("button", { name: "Go to Cloud City" }).click();
  const map = secondCity(page);
  await expect(map).toBeVisible({ timeout: 60_000 });
  await expect(map.locator("[data-building]")).toHaveCount(282);
  return map;
};

const FAILED = "Cloud City could not load. Check your connection";

test("asks only for the way there on a plain visit", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  await openCity(page);
  await expect(
    page.getByRole("button", { name: "Go to Cloud City" }),
  ).toBeVisible();
  // In 3D the drawing leaves once the scene stands.
  if (!inDepth()) await expect(page.locator(".skyline")).toHaveCount(1);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));

  const second = asked.filter((path) =>
    /town-aws|\/aws\.[^/]*\.model|\/towns\/|\/aws\//.test(path),
  );
  expect(second.length).toBeGreaterThan(0);
  second.forEach((path) => expect(path).toMatch(/\/town-aws-gate\./));
});

test("goes on opening an address from the trial", async ({ page }) => {
  await openCity(page, "/b/dns/?aws=1");
  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/:\d+\/$/);
  await goThere(page);
});

test.describe("when the way there does not load", () => {
  test.use({ serviceWorkers: "block" });

  test("the first city is all there is, and says nothing", async ({ page }) => {
    let tried = 0;
    await page.route("**/town-aws-gate*", (route) => {
      tried += 1;
      return route.abort();
    });
    await openCity(page);
    await expect.poll(() => tried).toBeGreaterThan(0);
    await page.waitForTimeout(500);
    await expect(page.getByRole("button", { name: /^Go to/ })).toHaveCount(0);
    await expect(page.getByText(/could not load|is loading/)).toHaveCount(0);
    await expect(page.locator(".city-map [data-building]")).toHaveCount(99);
  });
});

test("offline, says that it cannot go to a city never seen", async ({
  page,
  context,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "service worker behaviour is checked once, on desktop Chromium",
  );
  await openCity(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.goto("/");
  await page.getByRole("button", { name: "Go to Cloud City" }).click();
  await expect(page.getByText(FAILED)).toBeVisible();
  await expect(page.locator(".city-map [data-building]")).toHaveCount(99);
  // And brings the traveller home.
  await expect(
    page.locator('.city-map [data-building="dns"]'),
  ).toBeInViewport();
  await context.setOffline(false);
});

test("travels there, opens a service and goes back to a building", async ({
  page,
}) => {
  await openCity(page);
  const flat = test.info().project.name !== "chromium-3d";
  const itsCars = page.locator('[data-car^="cloud-"]');
  await expect(itsCars).toHaveCount(0);
  const map = await goThere(page);
  await expect(page.getByText("Arrived in Cloud City.")).toBeAttached();
  if (flat) await expect(itsCars).toHaveCount(16);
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
  await openCity(page);
  // The list has both cities from here on.
  await expect(
    page.getByRole("button", { name: "Go to Cloud City" }),
  ).toBeVisible();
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
  await openCity(page);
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
  await openCity(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  // The worker keeps what is fetched after it has taken over.
  await page.reload();
  await goThere(page);
  await page.waitForLoadState("networkidle");

  await context.setOffline(true);
  // Not a refresh, which would stay in the second city.
  await page.goto("/");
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

test.describe("a service's own address", () => {
  const card = (page: Page, name: string) =>
    page.getByRole("article", { name, exact: true });
  // Until the cover has gone and the card hangs in the city.
  const arrive = async (page: Page, path: string, name: string) => {
    await page.goto(path);
    await expect(page.locator(".building-panel")).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.locator(".arrival")).toHaveCount(0);
    await expect(card(page, name)).toBeVisible();
  };
  const definition = "Object storage for any amount of data";
  const serious = async (page: Page) =>
    (await new AxeBuilder({ page }).analyze()).violations
      .filter(({ impact }) => impact === "serious" || impact === "critical")
      .map(
        ({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(" | ")}`,
      );

  test("opens it, and the way on is the same as in the first city", async ({
    page,
  }) => {
    await arrive(page, "/aws/s3/", "S3");
    await expect(page).toHaveTitle("S3 · Cloud City");
    // The flat pictures go once the 3D stands, with nobody touching the map.
    if (inDepth())
      await expect(
        page.locator('[data-building^="aws/"] .building-art'),
      ).toHaveCount(0, { timeout: 60_000 });
    await expect(card(page, "S3")).toContainText(definition);
    await expect(
      card(page, "S3").getByRole("heading", { name: "S3" }),
    ).toBeFocused();
    // Its logo came, and is a picture.
    await expect
      .poll(() =>
        card(page, "S3")
          .locator("h2 img")
          .evaluate((logo: HTMLImageElement) => logo.naturalWidth),
      )
      .toBeGreaterThan(0);
    await expect(page.getByText("a guide to AWS services")).toBeVisible();
    // Nothing is wider than the screen, the line beside the name included.
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);

    await page.getByRole("button", { name: "Read more" }).click();
    await expect(
      page.getByRole("link", { name: "Amazon’s page for S3" }),
    ).toHaveAttribute("href", /^https:\/\/[a-z.]*aws\.amazon\.com\//);
    await page.getByRole("navigation").getByRole("button").last().click();
    await expect(card(page, "S3")).toHaveCount(0);
    await expect(page).not.toHaveURL(/\/aws\/s3\//);
    await expect(page).toHaveURL(/\/aws\/[^/]+\/$/);
    await page.goBack();
    await expect(card(page, "S3")).toBeVisible();
    await expect(page).toHaveURL(/\/aws\/s3\/$/);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("article")).toHaveCount(0);
    await expect(page).toHaveURL(/\/aws\/$/);

    await page.reload();
    await expect(page.locator(".arrival")).toHaveCount(0, { timeout: 60_000 });
    await expect(secondCity(page).locator("[data-building]")).toHaveCount(282);
    await expect(page.getByRole("article")).toHaveCount(0);
  });

  test("leads to a building of the first city", async ({ page }) => {
    await arrive(page, "/aws/vpc/", "VPC");
    await page.getByRole("button", { name: "Read more" }).click();
    const links = page.getByRole("region", { name: "In DevOps City" });
    await expect(links.getByRole("link")).toHaveCount(10);
    await links.getByRole("link").first().click();
    await expect(
      page.getByRole("application", { name: "DevOps City map" }),
    ).toBeVisible();
    await expect(page.locator('[data-concept="aws-vpc"]')).toBeVisible();
    await expect(page).toHaveURL(/\/b\/aws-vpc\/$/);
    // A refresh opens the same card.
    await page.reload();
    await expect(page.locator('[data-concept="aws-vpc"]')).toBeVisible();
    // On a phone the open card stands over the map's buttons.
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Go to Cloud City" }),
    ).toBeVisible();
  });

  test.describe("with files held back", () => {
    // Once the worker is in charge it asks for the files itself, which a test
    // cannot hold back, and on a slow machine it is in charge first.
    test.use({ serviceWorkers: "block" });

    test("a text that comes late moves neither the card nor the map", async ({
      page,
    }) => {
      let send = () => {};
      const held = new Promise<void>((resolve) => (send = resolve));
      await page.route("**/towns/aws/cards/storage.json", async (route) => {
        await held;
        await route.continue();
      });
      await arrive(page, "/aws/s3/", "S3");
      await page.waitForTimeout(500);
      await settled(page);
      // The visitor pans a little meanwhile.
      await page.locator(".city-map").focus();
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(500);
      await settled(page);
      const before = await cameraOf(page);
      const tail = () =>
        page.locator('[data-building="aws/s3"]').first().boundingBox();
      const stood = await tail();
      send();
      await expect(card(page, "S3")).toContainText(definition);
      await page.waitForTimeout(1_000);
      await settled(page);
      expect(await cameraOf(page)).toEqual(before);
      expect(await tail()).toEqual(stood);
      // All of the card is still on the screen.
      const box = (await card(page, "S3").boundingBox())!;
      const map = (await page.locator(".city-map").boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(map.y);
      expect(box.y + box.height).toBeLessThanOrEqual(map.y + map.height);
    });

    test("can be read when the city does not come", async ({ page }) => {
      await page.route("**/towns/aws/boxes.json", (route) => route.abort());
      await page.goto("/aws/s3/");
      // The 3D asks for the city again when it comes, so let it come first.
      if (inDepth())
        await expect(page.locator(".city-view[data-bare]")).toBeAttached();
      await expect(page.getByText(FAILED)).toBeInViewport();
      await expect(page.locator(".arrival")).toContainText(definition);
      expect(await serious(page)).toEqual([]);
      await page.unroute("**/towns/aws/boxes.json");
      await page.getByRole("button", { name: "Try again" }).click();
      await expect(page.locator(".building-panel")).toContainText(definition, {
        timeout: 60_000,
      });
    });
  });

  test("has no serious accessibility violations", async ({ page }) => {
    await arrive(page, "/aws/vpc/", "VPC");
    await page.getByRole("button", { name: "Read more" }).click();
    await page.waitForTimeout(500);
    await settled(page);
    expect(await serious(page)).toEqual([]);
  });

  test("answers 404 for a service there is not", async ({ page }) => {
    expect((await page.goto("/aws/nope/"))!.status()).toBe(404);
  });

  test("opens offline, with its name at least", async ({ page, context }) => {
    test.skip(
      test.info().project.name !== "chromium",
      "service worker behaviour is checked once, on desktop Chromium",
    );
    await openCity(page);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
      .toBe(true);
    await arrive(page, "/aws/s3/", "S3");
    await expect(card(page, "S3")).toContainText(definition);
    await page.waitForLoadState("networkidle");

    await context.setOffline(true);
    await arrive(page, "/aws/s3/", "S3");
    await expect(card(page, "S3")).toContainText(definition);
    await arrive(page, "/aws/sqs/", "SQS");
    await expect(card(page, "SQS")).toContainText(
      "This card’s text could not load.",
    );
    await context.setOffline(false);
  });
});
