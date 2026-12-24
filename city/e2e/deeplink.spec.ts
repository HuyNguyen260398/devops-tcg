import { expect, test } from "@playwright/test";
import { openCity } from "./city";

test("opens a building's own address with its card showing", async ({
  page,
}) => {
  const map = await openCity(page, "/b/dns/");

  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
  await expect(map.getByRole("button", { name: "DNS" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveTitle("DNS · DevOps City");
});

test("returns to the city on close, and Back reopens the building", async ({
  page,
}) => {
  await openCity(page, "/b/dns/");

  await page
    .getByRole("article", { name: "DNS" })
    .getByRole("button", { name: "Close" })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("article")).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/b\/dns\/(\?3d=1)?$/);
  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
});

test("gives a building opened from the map its own address", async ({
  page,
}) => {
  const map = await openCity(page);
  await map.getByRole("button", { name: "Kafka" }).focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/b\/kafka\/$/);
});

test("answers an unknown building with the 404 page", async ({ page }) => {
  const response = await page.goto("/b/not-a-building/");

  expect(response?.status()).toBe(404);
});
