import { expect, test, type Page } from "@playwright/test";
import { cameraOf, openCity } from "./city";

const view = (page: Page) => page.locator(".city-view");
const ready = (page: Page) =>
  expect(view(page)).toHaveAttribute("data-scene", "ready", {
    timeout: 20_000,
  });

// How many different colours a picture of the map holds, roughly.
const colours = async (page: Page) => {
  const shot = (await page.locator(".city-view").screenshot()).toString(
    "base64",
  );
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const { data: pixels } = context.getImageData(
      0,
      0,
      image.width,
      image.height,
    );
    const seen = new Set<number>();
    for (let i = 0; i < pixels.length; i += 4 * 37) {
      seen.add(
        ((pixels[i] >> 3) << 10) |
          ((pixels[i + 1] >> 3) << 5) |
          (pixels[i + 2] >> 3),
      );
    }
    return seen.size;
  }, shot);
};

test("draws the city in 3D once the map is up", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openCity(page, "/?3d=1");
  await ready(page);
  await expect.poll(() => colours(page)).toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test("keeps the drawn map when the model never comes", async ({ page }) => {
  await page.route(/\.model$/, (route) => route.abort());
  const asked = page.waitForRequest(/\.model$/);
  await openCity(page, "/?3d=1");
  await asked;
  await expect(view(page)).toHaveAttribute("data-scene", "off");
  await page.getByRole("button", { name: "DNS", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
});

test("asks for no model unless 3D is wanted", async ({ page }) => {
  const models: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".model")) models.push(request.url());
  });
  await openCity(page);
  await page.waitForTimeout(1500);
  await expect(view(page)).toHaveAttribute("data-scene", "off");
  expect(models).toEqual([]);
});

// Where the scene last looked, against where the map is, in screen pixels.
const gap = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>(".city-scene")!;
    const [x, y, zoom] = canvas.dataset.camera!.split(",").map(Number);
    const world = document.querySelector(".city-world")!;
    const [a, , , , e, f] = getComputedStyle(world)
      .transform.match(/[-\d.e]+/g)!
      .map(Number);
    return Math.max(Math.abs(x - e), Math.abs(y - f), Math.abs(zoom - a) * 640);
  });

test("lands with the map on a building's own link", async ({ page }) => {
  await openCity(page, "/b/dns/?3d=1");
  await ready(page);
  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
  await expect.poll(() => gap(page)).toBeLessThan(0.01);
  expect((await cameraOf(page)).zoom).toBeGreaterThanOrEqual(1);
});

test("glides with the map from one building to the next", async ({ page }) => {
  await openCity(page, "/b/dns/?3d=1");
  await ready(page);
  await expect.poll(() => gap(page)).toBeLessThan(0.01);
  const before = await cameraOf(page);
  // Watched from inside the page: right after the scene has drawn a frame,
  // the two have to agree.
  const worst = page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const canvas =
          document.querySelector<HTMLCanvasElement>(".city-scene")!;
        const world = document.querySelector(".city-world")!;
        const gaps: number[] = [];
        new MutationObserver(() => {
          const [x, y] = canvas.dataset.camera!.split(",").map(Number);
          const [, , , , e, f] = getComputedStyle(world)
            .transform.match(/[-\d.e]+/g)!
            .map(Number);
          gaps.push(Math.max(Math.abs(x - e), Math.abs(y - f)));
        }).observe(canvas, { attributeFilter: ["data-camera"] });
        setTimeout(() => resolve(gaps), 1500);
      }),
  );
  await page.getByRole("button", { name: /→$/ }).click();
  const gaps = await worst;
  expect(gaps.length).toBeGreaterThan(3);
  expect(Math.max(...gaps)).toBeLessThan(4);
  expect(await cameraOf(page)).not.toEqual(before);
  await expect.poll(() => gap(page)).toBeLessThan(0.01);
});
