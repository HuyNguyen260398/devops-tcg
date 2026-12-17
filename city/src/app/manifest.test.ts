import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PAPER } from "@/lib/paper";
import manifest from "./manifest";

const publicDir = path.resolve(__dirname, "../../public");

describe("web app manifest", () => {
  const data = manifest();

  it("installs the city as a standalone app on its own scope", () => {
    expect(data.name).toBe("DevOps City");
    expect(data.start_url).toBe("/");
    expect(data.scope).toBe("/");
    expect(data.display).toBe("standalone");
  });

  it("paints the splash and frame with the map's paper", () => {
    expect(data.background_color).toBe(PAPER);
    expect(data.theme_color).toBe(PAPER);
    const css = readFileSync(path.resolve(__dirname, "globals.css"), "utf8");
    expect(css).toContain(`--paper: ${PAPER};`);
  });

  it("ships every icon it names, including a maskable one", () => {
    const icons = data.icons ?? [];

    for (const icon of icons) {
      expect(existsSync(path.join(publicDir, icon.src)), icon.src).toBe(true);
    }
    expect(icons.some((icon) => icon.purpose === "maskable")).toBe(true);
    expect(icons.map((icon) => icon.sizes)).toContain("512x512");
  });
});
