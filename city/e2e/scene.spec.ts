import { expect, test, type Page } from "@playwright/test";
import { openCity } from "./city";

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
