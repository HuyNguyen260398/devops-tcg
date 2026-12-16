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
