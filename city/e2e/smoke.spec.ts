import { expect, test } from "@playwright/test";

test("opens on the city's name", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "DevOps City" }),
  ).toBeVisible();
});

test("loads its own font", async ({ page }) => {
  await page.goto("/");

  await expect
    .poll(() =>
      page.evaluate(async () => {
        await document.fonts.ready;
        return document.fonts.check('16px "City Mono"');
      }),
    )
    .toBe(true);
});

test("adds no horizontal overflow", async ({ page }) => {
  await page.goto("/");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
