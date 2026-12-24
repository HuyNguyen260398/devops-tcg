// Builds the city's 3D model from its 2D art: `pnpm model`, which `dev` and
// `build` run first. The exporter is TypeScript that imports the app's own
// components, so it is bundled into one throwaway file and run here, in Node
// with a pretend DOM. No browser: the deploy builds before it installs one.
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { JSDOM } from "jsdom";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "src/scene/generated/city.model");

// Inside the app, so the bundle finds its packages where the app does.
const cache = path.join(root, "node_modules/.cache");
await mkdir(cache, { recursive: true });
const workspace = await mkdtemp(path.join(cache, "model-"));

try {
  const bundle = path.join(workspace, "export.mjs");
  await build({
    stdin: {
      contents: `
        export { exportCity } from "./scripts/model/export";
        export { encodeModel } from "./src/scene/modelFormat";
      `,
      resolveDir: root,
      loader: "ts",
    },
    outfile: bundle,
    bundle: true,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    tsconfig: path.join(root, "tsconfig.json"),
    external: ["react", "react-dom", "react-dom/server", "three", "postcss"],
    logLevel: "warning",
  });

  globalThis.DOMParser = new JSDOM().window.DOMParser;
  const { exportCity, encodeModel } = await import(pathToFileURL(bundle).href);
  const css = await readFile(path.join(root, "src/app/globals.css"), "utf8");
  // CloudFront does not compress a file type it does not know, so it is
  // zipped here and unzipped by the page.
  const model = gzipSync(encodeModel(await exportCity(css)), { level: 9 });

  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, model);
  console.log(`city.model: ${model.length} bytes`);
} finally {
  await rm(workspace, { recursive: true, force: true });
}
