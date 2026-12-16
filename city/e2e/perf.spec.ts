import { expect, test } from "@playwright/test";
import { openCity } from "./city";

// A phone-class device: four times slower than this machine, dragging the
// map for two seconds. The camera must keep up at 30fps or better.
test("pans smoothly on a slow phone @slow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phone only");
  const map = await openCity(page);
  const box = await map.boundingBox();
  if (!box) throw new Error("no box");
  const client = await page.context().newCDPSession(page);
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
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await client.send("Emulation.setCPUThrottlingRate", { rate: 1 });

  const deltas = await page.evaluate(() =>
    (window as unknown as { __deltas: number[] }).__deltas.slice(5),
  );
  const average = deltas.reduce((sum, delta) => sum + delta, 0) / deltas.length;
  expect(1000 / average).toBeGreaterThanOrEqual(30);
});
