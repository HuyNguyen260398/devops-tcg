import { expect, test, type Locator, type Page } from "@playwright/test";

// Whether this is the project that runs the suite on the 3D city.
export const inDepth = () => test.info().project.name === "chromium-3d";

// Opens a page of the city and waits for the map to be measured and drawn,
// and for the 3D city to have taken over where the project has one.
export async function openCity(page: Page, path = "/"): Promise<Locator> {
  await page.goto(path);
  const map = page.getByRole("application", { name: "DevOps City map" });
  await expect(map.locator(".city-world")).toBeAttached();
  if (inDepth()) {
    await expect(page.locator(".city-view[data-bare]")).toBeAttached({
      timeout: 40_000,
    });
  }
  return map;
}

// Waits for every glide and fade to end. Those that never end do not count.
export const settled = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              ({ playState, effect }) =>
                playState === "running" &&
                effect?.getComputedTiming().iterations !== Infinity,
            ).length,
      ),
    )
    .toBe(0);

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

// Where a road tile's middle is on screen, measured from the robot: its
// shadow is centred on the middle of the tile it stands on.
export async function tileOnScreen(
  page: Page,
  tile: { col: number; row: number },
) {
  const [col, row] = (
    (await page.locator(".city-avatar").getAttribute("data-tile")) ?? ""
  )
    .split(",")
    .map(Number);
  const shadow = await page.locator(".city-avatar .robot-shadow").boundingBox();
  if (!shadow) throw new Error("no robot on screen");
  const { zoom } = await cameraOf(page);
  const dc = tile.col - col;
  const dr = tile.row - row;
  return {
    x: shadow.x + shadow.width / 2 + (dc - dr) * 32 * zoom,
    y: shadow.y + shadow.height / 2 + (dc + dr) * 16 * zoom,
  };
}
