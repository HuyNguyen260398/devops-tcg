import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Two workflows deploy from main: deploy.yml publishes the TCG and
// deploy-city.yml publishes the city. Their path filters decide which one a
// push wakes, so a commit that touches only the city must leave the TCG alone,
// and a change to something both sites are built from must deploy both.
const read = (name: string) =>
  readFileSync(path.resolve(__dirname, "../.github/workflows", name), "utf8");

// Reads the string list under `key:` in the push trigger.
const pathList = (workflow: string, key: string) => {
  const block = workflow.match(
    new RegExp(`\\n {4}${key}:\\n((?: {6}- "[^"]+"\\n)+)`),
  );
  expect(block, key).not.toBeNull();
  return [...block![1].matchAll(/- "([^"]+)"/g)].map((match) => match[1]);
};

// Enough of GitHub's glob syntax for these filters: ** crosses folders.
const matches = (glob: string, file: string) =>
  new RegExp(
    `^${glob
      .replace(/[.+^${}()|[\]\\]/g, "\\$&")
      .replace(/\*\*/g, "\u0000")
      .replace(/\*/g, "[^/]*")
      .replace(/\u0000/g, ".*")}$`,
  ).test(file);

const tcgIgnores = pathList(read("deploy.yml"), "paths-ignore");
const cityPaths = pathList(read("deploy-city.yml"), "paths");

const deploysTcg = (file: string) =>
  !tcgIgnores.some((glob) => matches(glob, file));
const deploysCity = (file: string) =>
  cityPaths.some((glob) => matches(glob, file));

describe("deploy path filters", () => {
  it.each([
    "city/src/components/CityMap.tsx",
    "infra/envs/city-prod/main.tf",
    ".github/workflows/deploy-city.yml",
  ])("deploys only the city for %s", (file) => {
    expect(deploysCity(file)).toBe(true);
    expect(deploysTcg(file)).toBe(false);
  });

  it.each([
    "frontend/src/components/ConceptDeck.tsx",
    "infra/envs/prod/main.tf",
    ".github/workflows/deploy.yml",
  ])("deploys only the TCG for %s", (file) => {
    expect(deploysTcg(file)).toBe(true);
    expect(deploysCity(file)).toBe(false);
  });

  it.each([
    "packages/concepts/src/conceptCards.ts",
    "packages/concepts/images/dns-sketch.svg",
    "pnpm-lock.yaml",
    "infra/modules/frontend/main.tf",
  ])("deploys both sites for %s", (file) => {
    expect(deploysTcg(file)).toBe(true);
    expect(deploysCity(file)).toBe(true);
  });

  it("never lets the TCG ignore a path the city does not deploy", () => {
    for (const glob of tcgIgnores) {
      expect(cityPaths, glob).toContain(glob);
    }
  });
});

// The city's worker follows the TCG's rule: it is published last, after the
// rest of the export is synced and the edge has dropped the old one, or a new
// worker could precache the old map and keep it until the next deploy.
describe("deploy order", () => {
  const workflow = read("deploy-city.yml");
  const position = (pattern: RegExp) => {
    const index = workflow.search(pattern);
    expect(index, String(pattern)).toBeGreaterThanOrEqual(0);
    return index;
  };

  it("keeps the new worker out of the bulk sync", () => {
    expect(workflow).toMatch(
      /aws s3 sync city\/out [^\n]*\n?[^\n]*--exclude "sw\.js"/,
    );
  });

  it("publishes the worker only after the edge has been invalidated", () => {
    const sync = position(/aws s3 sync city\/out/);
    const invalidate = position(/aws cloudfront create-invalidation/);
    const wait = position(/aws cloudfront wait invalidation-completed/);
    const worker = position(/aws s3 cp city\/out\/sw\.js/);

    expect(sync).toBeLessThan(invalidate);
    expect(invalidate).toBeLessThan(wait);
    expect(wait).toBeLessThan(worker);
  });

  it("smoke-checks the worker and the manifest", () => {
    expect(workflow).toMatch(/for path in [^\n]*\/manifest\.webmanifest/);
    expect(workflow).toMatch(/for path in [^\n]*\/sw\.js/);
  });
});

// The 3D tests need a machine of their own, so the browser suite is in two
// parts. Neither may be forgotten, nor the deploy go ahead without them.
describe("browser tests", () => {
  const deploy = read("deploy-city.yml");
  const quality = read("quality.yml");
  const { scripts } = JSON.parse(
    readFileSync(path.resolve(__dirname, "package.json"), "utf8"),
  ) as { scripts: Record<string, string> };

  it("run in both parts, on a pull request and before a deploy", () => {
    expect(quality).toContain("e2e: test:e2e:flat");
    expect(quality).toContain("run: pnpm test:e2e:3d");
    expect(deploy).toContain("run: pnpm test:e2e:${{ matrix.suite }}");
    expect(deploy).toMatch(/- suite: flat\n[^]*- suite: 3d\n/);
    expect(deploy).toMatch(/\n {2}deploy:\n[^]*?needs: \[city, browsers\]/);
  });

  it("leave no Playwright project out", () => {
    const config = readFileSync(
      path.resolve(__dirname, "playwright.config.ts"),
      "utf8",
    );
    const projects = [...config.matchAll(/^ {6}name: "([^"]+)"/gm)].map(
      (match) => match[1],
    );
    const parts = `${scripts["test:e2e:flat"]} ${scripts["test:e2e:3d"]}`;
    expect(projects).toHaveLength(4);
    projects.forEach((name) =>
      expect(parts).toMatch(new RegExp(`--project=${name}( |$)`)),
    );
  });
});
