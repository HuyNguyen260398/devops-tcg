// Builds the two cities' 3D models from the 2D art: `pnpm model`, which `dev` and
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
const models = path.join(root, "src/scene/generated");
// The second city's drawing, one picture for each thing in it.
const pictures = path.join(root, "public/towns/aws");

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
        // Later, on its own: it imports some of the art, which has to wait
        // until the exporter's recording has started.
        export const loadStamps = () => import("./scripts/model/aws");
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
  const { encodeModel, exportCity, loadStamps } = await import(
    pathToFileURL(bundle).href
  );
  const css = await readFile(path.join(root, "src/app/globals.css"), "utf8");
  const devops = await exportCity(css);
  const { awsPictures, stampAws } = await loadStamps();

  await mkdir(models, { recursive: true });
  for (const [name, model] of [
    ["city.model", devops],
    ["aws.model", stampAws(devops)],
  ]) {
    // CloudFront does not compress a file type it does not know, so it is
    // zipped here and unzipped by the page.
    // Less memory means shorter blocks, each with codes of its own, which suits
    // a model's separate runs of numbers better than one long block.
    const bytes = gzipSync(encodeModel(model), { level: 9, memLevel: 5 });
    await writeFile(path.join(models, name), bytes);
    console.log(`${name}: ${bytes.length} bytes`);
  }

  const drawn = Object.entries(awsPictures(devops));
  await rm(pictures, { recursive: true, force: true });
  await mkdir(pictures, { recursive: true });
  await Promise.all(
    drawn.map(([name, { svg }]) =>
      writeFile(path.join(pictures, `${name}.svg`), svg),
    ),
  );
  const boxes = Object.fromEntries(drawn.map(([name, { box }]) => [name, box]));
  await writeFile(path.join(pictures, "boxes.json"), JSON.stringify(boxes));
  const zipped = drawn.reduce(
    (sum, [, { svg }]) => sum + gzipSync(svg).length,
    0,
  );
  console.log(`${drawn.length} pictures: ${zipped} bytes zipped`);
} finally {
  await rm(workspace, { recursive: true, force: true });
}
