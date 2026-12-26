import { expect, test } from "@playwright/test";
import { inDepth, openCity } from "./city";

test("reaches every building by keyboard alone", async ({ page }) => {
  // Every press waits for a picture, which software WebGL takes its time over.
  if (inDepth()) test.slow();
  await openCity(page);
  await page.getByRole("button", { name: "All buildings" }).focus();
  await page.keyboard.press("Enter");
  const search = page.getByRole("searchbox", { name: "Find a building" });
  await search.focus();

  const reached = new Set<string>();
  for (let i = 0; i < 99; i += 1) {
    await page.keyboard.press("Tab");
    const href = await page.evaluate(() =>
      document.activeElement instanceof HTMLAnchorElement
        ? document.activeElement.getAttribute("href")
        : null,
    );
    if (href) reached.add(href);
  }

  expect(reached.size).toBe(99);
});

test("filters as you type and opens the choice", async ({ page }) => {
  const map = await openCity(page);
  await page.getByRole("button", { name: "All buildings" }).click();

  await page.getByRole("searchbox", { name: "Find a building" }).fill("kafka");
  await expect(page.getByText("1 of 99 buildings")).toBeVisible();
  await page.getByRole("link", { name: /^Kafka/ }).click();

  await expect(page.getByRole("article", { name: "Kafka" })).toBeVisible();
  await expect(map.getByRole("button", { name: "Kafka" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("types at 16px so a phone never zooms into the field", async ({
  page,
}) => {
  await openCity(page);
  await page.getByRole("button", { name: "All buildings" }).click();

  const size = await page
    .getByRole("searchbox")
    .evaluate((field) => getComputedStyle(field).fontSize);
  expect(size).toBe("16px");
});

test("opens the best match on Enter", async ({ page }) => {
  await openCity(page);
  await page.getByRole("button", { name: "All buildings" }).click();

  const search = page.getByRole("searchbox", { name: "Find a building" });
  await search.fill("load balancing");
  await search.press("Enter");

  await expect(
    page.getByRole("article", { name: "Load Balancing" }),
  ).toBeVisible();
});
