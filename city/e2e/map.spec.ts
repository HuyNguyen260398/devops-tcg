import { expect, test } from "@playwright/test";
import { cameraOf, openCity, visibleBuilding } from "./city";

test("stands all 99 buildings on the map", async ({ page }) => {
  const map = await openCity(page);

  await expect(map.getByRole("button")).toHaveCount(99);
  await expect(map.getByRole("button", { name: "DNS" })).toBeAttached();
});

test("opens a building on click or tap", async ({ page, isMobile }, info) => {
  await openCity(page);
  const building = await visibleBuilding(page);
  const name = await building.getAttribute("aria-label");

  if (info.project.name === "mobile" || isMobile) {
    await building.tap();
  } else {
    await building.click();
  }

  await expect(
    page.getByRole("heading", { level: 2, name: name ?? "" }),
  ).toBeVisible();
  await expect(building).toHaveAttribute("aria-pressed", "true");
});

test("opens a building with Enter", async ({ page }) => {
  const map = await openCity(page);

  await map.getByRole("button", { name: "Kafka" }).focus();
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", { level: 2, name: "Kafka" }),
  ).toBeVisible();
});

test("closes on Escape and hands focus back to the building", async ({
  page,
}) => {
  const map = await openCity(page);
  const kafka = map.getByRole("button", { name: "Kafka" });

  await kafka.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { level: 2, name: "Kafka" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");

  await expect(
    page.getByRole("heading", { level: 2, name: "Kafka" }),
  ).toHaveCount(0);
  await expect(kafka).toBeFocused();
});

test("pans on a drag that starts on a building, without opening it", async ({
  page,
}, info) => {
  test.skip(info.project.name === "mobile", "touch drags are covered below");
  await openCity(page);
  const building = await visibleBuilding(page);
  const box = await building.boundingBox();
  if (!box) throw new Error("no box");
  const before = await cameraOf(page);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 10, y + 5, { steps: 2 });
  await page.mouse.move(x + 20, y + 10, { steps: 2 });
  await page.mouse.up();

  const after = await cameraOf(page);
  expect(after.x).toBeCloseTo(before.x + 20, 0);
  await expect(page.getByRole("article")).toHaveCount(0);
});

test.describe("touch", () => {
  test.skip(({ hasTouch }) => !hasTouch, "phone only");

  test("pans with one finger without opening what it started on", async ({
    page,
  }) => {
    await openCity(page);
    const building = await visibleBuilding(page);
    const box = await building.boundingBox();
    if (!box) throw new Error("no box");
    const before = await cameraOf(page);
    const client = await page.context().newCDPSession(page);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y, id: 1 }],
    });
    for (let step = 1; step <= 5; step += 1) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x - step * 8, y, id: 1 }],
      });
    }
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });

    const after = await cameraOf(page);
    expect(after.x).toBeLessThan(before.x - 20);
    await expect(page.getByRole("article")).toHaveCount(0);
  });

  test("zooms with a two-finger pinch", async ({ page }) => {
    const map = await openCity(page);
    const box = await map.boundingBox();
    if (!box) throw new Error("no box");
    const before = await cameraOf(page);
    const client = await page.context().newCDPSession(page);
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [
        { x: cx - 30, y: cy, id: 1 },
        { x: cx + 30, y: cy, id: 2 },
      ],
    });
    for (let step = 1; step <= 6; step += 1) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          { x: cx - 30 - step * 10, y: cy, id: 1 },
          { x: cx + 30 + step * 10, y: cy, id: 2 },
        ],
      });
    }
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });

    const after = await cameraOf(page);
    expect(after.zoom).toBeGreaterThan(before.zoom * 1.5);
  });
});

test("zooms with the buttons and back out to the whole city", async ({
  page,
}) => {
  await openCity(page);
  const start = await cameraOf(page);

  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect
    .poll(async () => (await cameraOf(page)).zoom)
    .toBeGreaterThan(start.zoom);

  await page.getByRole("button", { name: "Show the whole city" }).click();
  await expect
    .poll(async () => (await cameraOf(page)).zoom)
    // A phone opens nearer than the whole city.
    .toBeLessThanOrEqual(start.zoom + 0.001);
});

test("shows the whole city on any screen", async ({ page }) => {
  await openCity(page);
  await page.getByRole("button", { name: "Show the whole city" }).click();

  // How many buildings are cut off, once the glide is over.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const map = document
          .querySelector(".city-map")!
          .getBoundingClientRect();
        return [...document.querySelectorAll("[data-building]")].filter(
          (building) => {
            const box = building.getBoundingClientRect();
            return (
              box.left < map.left ||
              box.right > map.right ||
              box.top < map.top ||
              box.bottom > map.bottom
            );
          },
        ).length;
      }),
    )
    .toBe(0);
});

test("adds no horizontal overflow to the page", async ({ page }) => {
  await openCity(page);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("glides the camera, but not under reduced motion", async ({ page }) => {
  await openCity(page);
  await page.getByRole("button", { name: "Zoom in" }).click();
  const gliding = await page
    .locator(".city-world")
    .evaluate((world) => getComputedStyle(world).transitionDuration);
  expect(gliding).not.toBe("0s");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Zoom in" }).click();
  const still = await page
    .locator(".city-world")
    .evaluate((world) => getComputedStyle(world).transitionDuration);
  expect(still).toBe("0s");
});

test("loads its own font and nothing from elsewhere", async ({ page }) => {
  const foreign: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:4174"))
      foreign.push(request.url());
  });
  await openCity(page);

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
  expect(foreign).toEqual([]);
});
