import { expect, test, type Page } from "@playwright/test";
import { cameraOf, openCity } from "./city";

const view = (page: Page) => page.locator(".city-view");

// How many different colours a picture of the map holds, roughly.
const colours = async (page: Page) => {
  const shot = (await page.locator(".city-view").screenshot()).toString(
    "base64",
  );
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const { data: pixels } = context.getImageData(
      0,
      0,
      image.width,
      image.height,
    );
    const seen = new Set<number>();
    for (let i = 0; i < pixels.length; i += 4 * 37) {
      seen.add(
        ((pixels[i] >> 3) << 10) |
          ((pixels[i + 1] >> 3) << 5) |
          (pixels[i + 2] >> 3),
      );
    }
    return seen.size;
  }, shot);
};

test("draws the city in 3D once the map is up", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openCity(page);
  await expect.poll(() => colours(page)).toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test.describe("without a stored copy", () => {
  // A worker that has already stored the model would answer for the network.
  test.use({ serviceWorkers: "block" });

  test("keeps the drawn map when the model never comes", async ({ page }) => {
    await page.route(/\.model$/, (route) => route.abort());
    const asked = page.waitForRequest(/\.model$/);
    await page.goto("/");
    await asked;
    await expect(view(page)).toHaveAttribute("data-scene", "off");
    await page.getByRole("button", { name: "DNS", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
  });
});

test("asks for no model when the address turns the 3D off", async ({
  page,
}) => {
  const models: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".model")) models.push(request.url());
  });
  await page.goto("/?3d=0");
  await expect(page.locator(".city-world")).toBeAttached();
  await page.waitForTimeout(3000);
  await expect(view(page)).toHaveAttribute("data-scene", "off");
  expect(models).toEqual([]);
});

// Where the scene last looked, against where the map is, in screen pixels.
const gap = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>(".city-scene")!;
    const [x, y, zoom] = canvas.dataset.camera!.split(",").map(Number);
    const world = document.querySelector(".city-world")!;
    const [a, , , , e, f] = getComputedStyle(world)
      .transform.match(/[-\d.e]+/g)!
      .map(Number);
    return Math.max(Math.abs(x - e), Math.abs(y - f), Math.abs(zoom - a) * 640);
  });

test("lands with the map on a building's own link", async ({ page }) => {
  await openCity(page, "/b/dns/");
  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
  await expect.poll(() => gap(page)).toBeLessThan(0.01);
  expect((await cameraOf(page)).zoom).toBeGreaterThanOrEqual(1);
});

test("glides with the map from one building to the next", async ({ page }) => {
  await openCity(page, "/b/dns/");
  await expect.poll(() => gap(page)).toBeLessThan(0.01);
  const before = await cameraOf(page);
  // Watched from inside the page: right after the scene has drawn a frame,
  // the two have to agree. The watch runs from the click, not from before it,
  // and for at least four frames: a busy machine can take longer than the
  // whole glide to get the click in, and draws only a few frames a second.
  const worst = page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const canvas =
          document.querySelector<HTMLCanvasElement>(".city-scene")!;
        const world = document.querySelector(".city-world")!;
        const gaps: number[] = [];
        let clicked: number | undefined;
        addEventListener("click", () => (clicked = performance.now()), {
          capture: true,
          once: true,
        });
        new MutationObserver(() => {
          const [x, y] = canvas.dataset.camera!.split(",").map(Number);
          const [, , , , e, f] = getComputedStyle(world)
            .transform.match(/[-\d.e]+/g)!
            .map(Number);
          if (clicked === undefined) return;
          gaps.push(Math.max(Math.abs(x - e), Math.abs(y - f)));
          if (gaps.length > 3 && performance.now() - clicked > 1500)
            resolve(gaps);
        }).observe(canvas, { attributeFilter: ["data-camera"] });
      }),
  );
  await page.getByRole("button", { name: /→$/ }).click();
  const gaps = await worst;
  expect(gaps.length).toBeGreaterThan(3);
  expect(Math.max(...gaps)).toBeLessThan(4);
  expect(await cameraOf(page)).not.toEqual(before);
  await expect.poll(() => gap(page)).toBeLessThan(0.01);
});

test("opens a tall building tapped just under its roof", async ({ page }) => {
  await openCity(page);
  // The tallest one that is wholly on screen, and the top of what is drawn.
  const { id, x, y } = await page.evaluate(() => {
    const all = [...document.querySelectorAll<SVGElement>("[data-building]")]
      .map((building) => ({
        id: building.dataset.building!,
        box: building.querySelector(".building-hit")!.getBoundingClientRect(),
      }))
      .filter(({ box }) => box.top > 80 && box.bottom < innerHeight - 20)
      .sort((a, b) => b.box.height - a.box.height);
    const { id, box } = all[0];
    for (let y = box.top + 4; y < box.bottom; y += 1) {
      for (let x = box.left; x < box.right; x += 1) {
        const hit = document.elementFromPoint(x, y);
        if (
          hit?.closest<SVGElement>("[data-building]")?.dataset.building === id
        )
          return { id, x, y, top: box.top };
      }
    }
    throw new Error(`nothing of ${id} takes a tap`);
  });
  const name = await page
    .locator(`[data-building="${id}"]`)
    .getAttribute("aria-label");
  await page.mouse.click(x, y);
  await expect(page.getByRole("article", { name: name! })).toBeVisible();
});

test("gives the drawing back when the graphics chip lets go", async ({
  page,
}) => {
  await openCity(page, "/b/dns/");
  await expect(page.locator(".building-art")).toHaveCount(0);
  await page.evaluate(() =>
    document
      .querySelector<HTMLCanvasElement>(".city-scene")!
      .getContext("webgl2")!
      .getExtension("WEBGL_lose_context")!
      .loseContext(),
  );
  await expect(view(page)).toHaveAttribute("data-scene", "off");
  await expect(page.locator(".building-art")).toHaveCount(91);
  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
});

const picture = (page: Page) => page.locator(".city-view").screenshot();

test("moves by itself", async ({ page }) => {
  await openCity(page);
  const before = await picture(page);
  await page.waitForTimeout(500);
  expect(before.equals(await picture(page))).toBe(false);
});

test("stands still under reduced motion, and still goes where it is sent", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openCity(page);
  // The drawn edges come in once they have been worked out.
  await expect(page.locator(".city-scene")).toHaveAttribute("data-edges", "", {
    timeout: 40_000,
  });
  const before = await picture(page);
  await page.waitForTimeout(1000);
  expect(before.equals(await picture(page))).toBe(true);

  await page.getByRole("button", { name: "DNS", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("article", { name: "DNS" })).toBeVisible();
  await expect.poll(() => gap(page)).toBeLessThan(0.01);
  expect(before.equals(await picture(page))).toBe(false);
});

// How bright a picture of the map is on average, 0 to 255.
const brightness = async (page: Page) =>
  page.evaluate(
    async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d")!;
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, 1, 1);
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
      return (r + g + b) / 3;
    },
    (await picture(page)).toString("base64"),
  );

test("goes from day to dusk to night, and remembers", async ({ page }) => {
  await openCity(page);
  const day = await brightness(page);
  const button = page.getByRole("button", { name: /^Time of day/ });
  const box = (await button.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);

  await button.click();
  await button.click();
  await expect(button).toHaveAccessibleName("Time of day: Night");
  await expect.poll(() => brightness(page)).toBeLessThan(day * 0.6);

  await openCity(page);
  await expect(button).toHaveAccessibleName("Time of day: Night");
  await expect.poll(() => brightness(page)).toBeLessThan(day * 0.6);
});

// Runs `trouble` when the 3D city links its first shader, which is while it is
// still starting up. The check for WebGL that comes before links none.
const failWhileStarting = (page: Page, trouble: "lost" | "shader") =>
  page.addInitScript((kind) => {
    const context = WebGL2RenderingContext.prototype;
    if (kind === "lost") {
      const link = context.linkProgram;
      context.linkProgram = function (program) {
        link.call(this, program);
        this.getExtension("WEBGL_lose_context")?.loseContext();
      };
      return;
    }
    const source = context.shaderSource;
    context.shaderSource = function (shader, text) {
      // Only the city's own material has windows to light.
      source.call(
        this,
        shader,
        text.includes("openSky") ? `${text}\nnot a shader` : text,
      );
    };
  }, trouble);

for (const trouble of ["lost", "shader"] as const) {
  test(`keeps the drawn map when starting fails (${trouble})`, async ({
    page,
  }) => {
    await failWhileStarting(page, trouble);
    const warned = page.waitForEvent("console", {
      predicate: (message) => message.text().includes("stays flat"),
      timeout: 40_000,
    });
    await page.goto("/");
    await warned;
    await expect(view(page)).toHaveAttribute("data-scene", "off");
    await expect(page.locator(".building-art")).toHaveCount(91);
  });
}
