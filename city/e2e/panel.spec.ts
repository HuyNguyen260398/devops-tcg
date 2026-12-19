import { expect, test, type Page } from "@playwright/test";
import { conceptCards } from "@devops/concepts";
import { openCity } from "./city";

const openDns = async (page: Page) => {
  const map = await openCity(page);
  await map.getByRole("button", { name: "DNS" }).focus();
  await page.keyboard.press("Enter");
  return page.getByRole("article", { name: "DNS" });
};

test("opens a building's card as a peek", async ({ page }) => {
  const panel = await openDns(page);

  await expect(panel.getByText("Relay Bazaar", { exact: true })).toBeVisible();
  await expect(panel.getByRole("region", { name: "Keywords" })).toBeVisible();
  await expect(panel.getByRole("region", { name: "Components" })).toHaveCount(
    0,
  );
});

test("reads more to show the whole card", async ({ page }) => {
  const panel = await openDns(page);

  await panel.getByRole("button", { name: "Read more" }).click();

  await expect(panel.getByRole("region", { name: "Components" })).toBeVisible();
  await expect(
    panel.getByRole("region", { name: "How it works" }),
  ).toBeAttached();
  await expect(panel.getByRole("button", { name: "Show less" })).toBeVisible();
});

test("hangs the card above its building, inside the map", async ({ page }) => {
  await openDns(page);
  const popover = page.locator(".building-popover");
  await expect(popover).toHaveAttribute("data-side", "above");

  // Where the tail's tip is against the top middle of the building's label.
  // The tip is the bottom middle of the tail's turned square. The camera
  // glides there, so this settles once the glide ends.
  const miss = () =>
    page.evaluate(() => {
      const tail = document
        .querySelector(".building-popover-tail")
        ?.getBoundingClientRect();
      const label = document
        .querySelector(".selected-label rect")
        ?.getBoundingClientRect();
      if (!tail || !label) return Infinity;
      return Math.max(
        Math.abs(tail.x + tail.width / 2 - (label.x + label.width / 2)),
        Math.abs(tail.bottom - label.top),
      );
    });
  await expect.poll(miss).toBeLessThan(4);

  const card = await page.locator(".building-popover-card").boundingBox();
  const label = await page.locator(".selected-label rect").boundingBox();
  const map = await page.locator(".city-map").boundingBox();
  if (!card || !label || !map) throw new Error("not on screen");
  expect(card.x).toBeGreaterThanOrEqual(map.x);
  expect(card.y).toBeGreaterThanOrEqual(map.y);
  expect(card.x + card.width).toBeLessThanOrEqual(map.x + map.width);
  expect(card.y + card.height).toBeLessThanOrEqual(label.y);
});

test("walks the district from the card", async ({ page }) => {
  const map = await openCity(page);
  await map.getByRole("button", { name: "DNS" }).focus();
  await page.keyboard.press("Enter");

  await page.getByRole("button", { name: "Proxy →" }).click();

  await expect(page.getByRole("article", { name: "Proxy" })).toBeVisible();
  await expect(
    map.getByRole("button", { name: "Proxy", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("steps through how it works", async ({ page }) => {
  const panel = await openDns(page);
  await panel.getByRole("button", { name: "Read more" }).click();

  await panel.getByRole("button", { name: "Next step" }).click();

  await expect(panel.getByText(/Step 2 of \d/)).toBeVisible();
});

test("keeps the card's controls large enough to touch", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "phone only");
  const panel = await openDns(page);
  await panel.getByRole("button", { name: "Read more" }).click();

  for (const button of await panel.getByRole("button").all()) {
    const box = await button.boundingBox();
    if (!box) continue;
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});

test("shows the concept's sketch when reading more", async ({ page }) => {
  const panel = await openDns(page);
  await panel.getByRole("button", { name: "Read more" }).click();

  const dns = conceptCards.find((card) => card.id === "dns");
  const sketch = panel.getByRole("img", { name: dns?.image.sketch.alt });
  await expect(sketch).toBeVisible();
  await expect
    .poll(() =>
      sketch.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
});

test("serves every building's sketch", async ({ request }) => {
  for (const card of conceptCards) {
    const response = await request.get(card.image.sketch.src);
    expect(response.status(), card.id).toBe(200);
    expect(response.headers()["content-type"], card.id).toContain("svg");
  }
});
