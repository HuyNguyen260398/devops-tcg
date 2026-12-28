import { defineConfig, devices } from "@playwright/test";

// Same two projects as the TCG: a desktop browser and a 320px touch phone.
// Both run with WebGL switched off, so they hold the city to what it is
// without the 3D. The third switches on a software WebGL and runs
// everything but the drawing's own tests again on the 3D city. The last one
// times the drawn map on a slow phone, by itself once the others are done.
// Port 4174 so both apps' suites can run side by side.
const FLAT = { args: ["--disable-3d-apis"] };
const IN_DEPTH = /scene\.spec\.ts/;
const TIMED = /perf\.spec\.ts/;
// These look at the SVG drawing itself, or at the page before there is a map.
const FLAT_ONLY = /(art|roads|smoke|pwa|perf)\.spec\.ts/;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://127.0.0.1:4174", trace: "on-first-retry" },
  projects: [
    {
      name: "chromium",
      testIgnore: [IN_DEPTH, TIMED],
      use: { ...devices["Desktop Chrome"], launchOptions: FLAT },
    },
    {
      name: "mobile",
      testIgnore: [IN_DEPTH, TIMED],
      use: {
        viewport: { width: 320, height: 700 },
        hasTouch: true,
        launchOptions: FLAT,
      },
    },
    {
      name: "chromium-3d",
      testIgnore: FLAT_ONLY,
      // Every picture is worked out on the processor, a few a second on a
      // small CI machine and fewer on a slow one: fewer pixels, more
      // patience, and in CI no second test drawing beside it.
      workers: process.env.CI ? 1 : undefined,
      timeout: 180_000,
      expect: { timeout: 45_000 },
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1024, height: 640 },
        launchOptions: {
          args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        },
      },
    },
    {
      name: "speed",
      testMatch: TIMED,
      dependencies: ["chromium", "mobile", "chromium-3d"],
      // One worker for the project: its tests never run beside each other.
      fullyParallel: false,
      use: {
        viewport: { width: 320, height: 700 },
        hasTouch: true,
        launchOptions: FLAT,
        // Recording a trace would be timed too.
        trace: "off",
      },
    },
  ],
  webServer: {
    // serve.json mirrors the CloudFront response headers, so the suite runs
    // against the same CSP as production.
    command:
      "node ./node_modules/serve/build/main.js out --config ../serve.json --listen 4174",
    url: "http://127.0.0.1:4174",
    reuseExistingServer: !process.env.CI,
  },
});
