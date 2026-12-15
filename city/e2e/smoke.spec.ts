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
        const faces = [
          ...(await document.fonts.load('16px "City Mono"')),
          ...(await document.fonts.load('700 16px "City Mono"')),
        ];
        return (
          faces.length === 2 && faces.every((face) => face.status === "loaded")
        );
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
