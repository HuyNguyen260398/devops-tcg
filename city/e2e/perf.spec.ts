import { expect, test, type CDPSession, type Page } from "@playwright/test";
import { openCity, tileOnScreen } from "./city";

// A phone-class device: four times slower than this machine, dragging the
// map for two seconds. The camera must keep up at 30fps or better.
//
// playwright.config.ts runs these after every other test, one at a time and
// with no trace, so they time the city and not their neighbours. The middle
// one of three pans counts: a hitch of the machine's own spoils one of them,
// and a city that is too slow spoils them all.
const PANS = 3;
// Two ends of the road along the Town Square's front, for the robot to walk
// between.
const ENDS = [
  { col: 24, row: 21 },
  { col: 19, row: 21 },
];

const panFor2s = async (page: Page, client: CDPSession): Promise<number> => {
  const box = await page.locator(".city-map").boundingBox();
  if (!box) throw new Error("no box");
  await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.evaluate(() => {
    const deltas: number[] = [];
    let last = performance.now();
    const tick = (now: number) => {
      deltas.push(now - last);
      last = now;
      if (deltas.length < 1000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    (window as unknown as { __deltas: number[] }).__deltas = deltas;
  });

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y, id: 1 }],
  });
  const started = Date.now();
  let step = 0;
  while (Date.now() - started < 2000) {
    step += 1;
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        {
          x: x + Math.sin(step / 6) * 80,
          y: y + Math.cos(step / 6) * 60,
          id: 1,
        },
      ],
    });
  }
  const deltas = await page.evaluate(() =>
    (window as unknown as { __deltas: number[] }).__deltas.slice(5),
  );
  await client.send("Emulation.setCPUThrottlingRate", { rate: 1 });

  // The finger goes back to where it started and rests before it lifts, so
  // the next pan starts on the same view and no flick runs into it.
  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x, y, id: 1 }],
  });
  await page.waitForTimeout(200);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });

  const average = deltas.reduce((sum, delta) => sum + delta, 0) / deltas.length;
  return 1000 / average;
};

const expectSmooth = (fps: readonly number[]) => {
  const seen = fps.map((n) => n.toFixed(1)).join(", ");
  test.info().annotations.push({ type: "fps", description: seen });
  const middle = [...fps].sort((a, b) => a - b)[Math.floor(PANS / 2)];
  expect(middle, `frames a second: ${seen}`).toBeGreaterThanOrEqual(30);
};

for (const walking of [false, true]) {
  test(`pans smoothly on a slow phone${walking ? " while the robot walks" : ""} @slow`, async ({
    page,
  }) => {
    await openCity(page);
    // The other city's skyline comes a moment later, and is part of the map.
    await expect(
      page.getByRole("button", { name: "Go to Cloud City" }),
    ).toBeVisible();
    await expect(page.locator(".skyline")).toHaveCount(1);
    // The offline copy of the city is put away first: it is a one-off.
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
    const client = await page.context().newCDPSession(page);

    const fps: number[] = [];
    for (let pan = 0; pan < PANS; pan += 1) {
      if (walking) {
        const { x, y } = await tileOnScreen(page, ENDS[pan % 2]);
        // A finger: a mouse would stay on the map and be looked up every frame.
        await page.touchscreen.tap(x, y);
        await expect(page.locator(".city-avatar")).toHaveAttribute(
          "data-walking",
          "",
        );
      }
      fps.push(await panFor2s(page, client));
      if (walking)
        await expect(page.locator(".city-avatar")).not.toHaveAttribute(
          "data-walking",
        );
    }

    expectSmooth(fps);
  });
}

test("pans smoothly in the second city, drawn, on a slow phone @slow", async ({
  page,
}) => {
  await openCity(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await page.getByRole("button", { name: "Go to Cloud City" }).click();
  await expect(page.locator(".city-map [data-building]")).toHaveCount(282);
  await page.waitForLoadState("networkidle");
  // The journey takes 1.6s, and the pictures a moment to be drawn first.
  await page.waitForTimeout(2500);
  const client = await page.context().newCDPSession(page);
  const fps: number[] = [];
  for (let pan = 0; pan < PANS; pan += 1)
    fps.push(await panFor2s(page, client));
  expectSmooth(fps);
});
