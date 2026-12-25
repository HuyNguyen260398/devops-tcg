import { expect, test } from "@playwright/test";
import { openCity } from "./city";

test("lays one road network through the whole city", async ({ page }) => {
  const map = await openCity(page);

  await expect(map.locator(".town-roads .road-paving")).toHaveCount(1);
  await expect(map.locator(".town-square")).toHaveCount(1);
  await expect(map.locator(".town-parks .park-lawn")).toHaveCount(1);
});

test("mixes the styles on one grid, with no district ground", async ({
  page,
}) => {
  const map = await openCity(page);

  await expect(map.locator(".district-ground")).toHaveCount(0);
  await expect(map.locator("[data-feature]")).toHaveCount(0);
  // The first row of the grid holds buildings from more than two districts.
  const districts = await map
    .locator("[data-building]")
    .evaluateAll(
      (all) => new Set(all.map((b) => b.getAttribute("data-district"))).size,
    );
  expect(districts).toBe(14);
});
