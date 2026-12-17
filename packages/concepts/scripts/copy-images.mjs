// Copies the concept artwork from packages/concepts/images into an app's
// public/images folder. The artwork lives here, beside the data that names it,
// so it outlives either app; each app copies what it serves at the start of
// `dev` and `build`, and git ignores the copies.
//
//   node ../packages/concepts/scripts/copy-images.mjs public/images
//   node ../packages/concepts/scripts/copy-images.mjs public/images --sketches
//
// --sketches copies only the *-sketch.svg line drawings (and the licence
// notes, which every copy keeps).
import { copyFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const IMAGES_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../images",
);

const ATTRIBUTION = "ATTRIBUTION.md";

export const selectImages = (names, { sketchesOnly = false } = {}) =>
  names
    .filter(
      (name) =>
        name === ATTRIBUTION || !sketchesOnly || name.endsWith("-sketch.svg"),
    )
    .sort();

export const copyImages = async (
  destination,
  { sketchesOnly = false, source = IMAGES_DIR } = {},
) => {
  const names = selectImages(await readdir(source), { sketchesOnly });

  // A clean folder, so a file renamed or dropped here never lingers in an app.
  await rm(destination, { recursive: true, force: true });
  await mkdir(destination, { recursive: true });
  await Promise.all(
    names.map((name) =>
      copyFile(path.join(source, name), path.join(destination, name)),
    ),
  );
  return names;
};

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [destination, flag] = process.argv.slice(2);
  const names = await copyImages(path.resolve(destination), {
    sketchesOnly: flag === "--sketches",
  });
  console.log(`copied ${names.length} artwork files to ${destination}`);
}
