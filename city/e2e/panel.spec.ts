import { expect, test } from "@playwright/test";
import { conceptCards } from "@devops/concepts";
import { openCity } from "./city";

test("shows the whole card for a building", async ({ page }) => {
  const map = await openCity(page);
  await map.getByRole("button", { name: "DNS" }).focus();
  await page.keyboard.press("Enter");

  const panel = page.getByRole("article", { name: "DNS" });
  await expect(panel.getByText("Relay Bazaar", { exact: true })).toBeVisible();
  await expect(panel.getByRole("region", { name: "Keywords" })).toBeVisible();
  await expect(
    panel.getByRole("region", { name: "Components" }),
  ).toBeAttached();
  await expect(
    panel.getByRole("region", { name: "How it works" }),
  ).toBeAttached();
});

test("walks the district from the panel", async ({ page }) => {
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
  const map = await openCity(page);
  await map.getByRole("button", { name: "DNS" }).focus();
  await page.keyboard.press("Enter");
  const panel = page.getByRole("article", { name: "DNS" });

  await panel.getByRole("button", { name: "Next step" }).click();

  await expect(panel.getByText(/Step 2 of \d/)).toBeVisible();
});

test("keeps the panel's controls large enough to touch", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "phone only");
  const map = await openCity(page);
  await map.getByRole("button", { name: "DNS" }).focus();
  await page.keyboard.press("Enter");

  for (const button of await page
    .getByRole("dialog")
    .getByRole("button")
    .all()) {
    const box = await button.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});

test("opens on the concept's sketch", async ({ page }) => {
  const map = await openCity(page);
  await map.getByRole("button", { name: "DNS" }).focus();
  await page.keyboard.press("Enter");

  const dns = conceptCards.find((card) => card.id === "dns");
  const sketch = page
    .getByRole("article", { name: "DNS" })
    .getByRole("img", { name: dns?.image.sketch.alt });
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
