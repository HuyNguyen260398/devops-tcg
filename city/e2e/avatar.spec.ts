import { expect, test } from "@playwright/test";
import { inDepth, openCity, tileOnScreen } from "./city";

const robot = (page: import("@playwright/test").Page) =>
  page.locator(".city-avatar");

// No walk lasts longer than about three seconds. In 3D a slow machine draws so
// few pictures that the clock is no measure of it.
const walkTime = () => (inDepth() ? 45_000 : 4_000);

test("starts the robot in the Town Square", async ({ page }) => {
  await openCity(page);

  await expect(robot(page)).toHaveAttribute("data-tile", "22,16");
  await expect(robot(page)).toHaveAttribute("aria-hidden", "true");
});

test("opens a picked building at once and walks the robot to its door", async ({
  page,
}) => {
  const map = await openCity(page);
  const dns = map.getByRole("button", { name: "DNS" });
  const door = await dns.getAttribute("data-door");

  await dns.focus();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
  await expect(robot(page)).toHaveAttribute("data-walking", "");
  await expect(page.locator('.sr-only[aria-live="polite"]')).toHaveText(
    "Walking to DNS",
  );

  await expect(robot(page)).toHaveAttribute("data-tile", door ?? "", {
    timeout: walkTime(),
  });
  await expect(robot(page)).not.toHaveAttribute("data-walking");
  await expect(page.locator('.sr-only[aria-live="polite"]')).toHaveText(
    "Arrived at DNS",
  );
});

test("starts the robot at the door of a building opened by its address", async ({
  page,
}) => {
  const map = await openCity(page, "/b/dns/");
  const door = await map
    .getByRole("button", { name: "DNS" })
    .getAttribute("data-door");

  await expect(robot(page)).toHaveAttribute("data-tile", door ?? "");
});

test("walks to a road tile that is clicked", async ({ page }) => {
  await openCity(page);
  const target = { col: 24, row: 20 };
  const { x, y } = await tileOnScreen(page, target);

  await page.mouse.click(x, y);

  await expect(robot(page)).toHaveAttribute("data-tile", "24,20", {
    timeout: walkTime(),
  });
  await expect(page.getByRole("article")).toHaveCount(0);
});

test("walk mode steps with the keys, and Enter at a door goes in", async ({
  page,
}) => {
  const map = await openCity(page, "/b/dns/");
  const door = await map
    .getByRole("button", { name: "DNS" })
    .getAttribute("data-door");
  await page.keyboard.press("Escape");
  const close = page.getByRole("button", { name: "Close" });
  if (await close.isVisible()) await close.click();
  await expect(page.getByRole("article")).toHaveCount(0);

  const toggle = page.getByRole("button", { name: "Walk mode" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(map).toBeFocused();
  const sign = map.locator(".door-sign");
  await expect(sign).toBeVisible();

  // Step off along whichever road leads away, then back onto the door.
  const [col, row] = (door ?? "").split(",").map(Number);
  const steps: [string, string, string][] = [
    ["ArrowRight", "ArrowLeft", `${col + 1},${row}`],
    ["ArrowDown", "ArrowUp", `${col},${row + 1}`],
    ["ArrowLeft", "ArrowRight", `${col - 1},${row}`],
    ["ArrowUp", "ArrowDown", `${col},${row - 1}`],
  ];
  let moved = false;
  for (const [away, back, tile] of steps) {
    await page.keyboard.press(away);
    // Long enough for a step, a quarter of a second, on a slow machine too.
    const stepped = await expect(robot(page))
      .toHaveAttribute("data-tile", tile, {
        timeout: inDepth() ? 10_000 : 2_000,
      })
      .then(
        () => true,
        () => false,
      );
    if (stepped) {
      await page.keyboard.press(back);
      moved = true;
      break;
    }
  }
  expect(moved).toBe(true);
  await expect(robot(page)).toHaveAttribute("data-tile", door ?? "");
  await expect(sign).toBeVisible();

  const title = (await sign.textContent())?.replace(/^Enter /, "") ?? "";
  await page.keyboard.press("Enter");
  await expect(page.getByRole("article", { name: title })).toBeVisible();
});
