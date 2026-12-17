import { expect, test } from "@playwright/test";
import { openCity } from "./city";

test("lays one road network through the whole city", async ({ page }) => {
  const map = await openCity(page);

  await expect(map.locator(".town-roads .road-paving")).toHaveCount(1);
  await expect(map.locator(".town-square")).toHaveCount(1);
  await expect(map.locator(".district-streets")).toHaveCount(6);
  await expect(map.locator(".town-parks .park-lawn")).toHaveCount(1);
});

test("draws districts as neighbourhoods, with no border", async ({ page }) => {
  const map = await openCity(page);
  const strokes = await map
    .locator(".district-ground")
    .evaluateAll((grounds) => grounds.map((g) => getComputedStyle(g).stroke));

  expect(strokes).toHaveLength(6);
  for (const stroke of strokes) expect(stroke).toBe("none");
});
