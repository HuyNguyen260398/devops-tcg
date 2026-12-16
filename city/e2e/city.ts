import { expect, type Locator, type Page } from "@playwright/test";

// Opens a page of the city and waits for the map to be measured and drawn.
export async function openCity(page: Page, path = "/"): Promise<Locator> {
  await page.goto(path);
  const map = page.getByRole("application", { name: "DevOps City map" });
  await expect(map.locator(".city-world")).toBeAttached();
  return map;
}

// The camera's current transform, read from the world group's inline style.
export async function cameraOf(page: Page) {
  return page.locator(".city-world").evaluate((world) => {
    const match =
      /translate\(([-\d.e]+)px, ([-\d.e]+)px\) scale\(([-\d.e]+)\)/.exec(
        (world as SVGGElement).style.transform,
      );
    if (!match)
      throw new Error(`no camera in ${(world as SVGGElement).style.transform}`);
    return { x: Number(match[1]), y: Number(match[2]), zoom: Number(match[3]) };
  });
}

// A building that is fully inside the map's visible area right now, so a
// click or tap on it lands without panning first.
export async function visibleBuilding(page: Page): Promise<Locator> {
  const id = await page.evaluate(() => {
    const map = document.querySelector(".city-map")?.getBoundingClientRect();
    if (!map) return null;
    const inside = [
      ...document.querySelectorAll<SVGGElement>("[data-building]"),
    ]
      .map((element) => ({ element, box: element.getBoundingClientRect() }))
      .filter(
        ({ box }) =>
          box.left > map.left + 8 &&
          box.right < map.right - 70 &&
          box.top > map.top + 8 &&
          box.bottom < map.bottom - 8,
      );
    // Prefer the nearest (last-painted) so nothing stands in front of it.
    return inside.at(-1)?.element.getAttribute("data-building") ?? null;
  });
  if (!id) throw new Error("no building fully on screen");
  return page.locator(`[data-building="${id}"]`);
}
