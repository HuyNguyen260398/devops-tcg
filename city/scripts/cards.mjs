// Splits the service cards (src/towns/aws/cards.json) into a file for each
// quarter, which a card fetches when it opens, and one with every keyword,
// for the search, and puts the logos beside them. `dev` and `build` run it after `pnpm model`, which empties
// the folder this one is in.
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const aws = path.join(root, "src/towns/aws");

const quartersOf = async () => {
  const { outputFiles } = await build({
    entryPoints: [path.join(aws, "services.ts")],
    write: false,
    bundle: true,
    format: "esm",
  });
  const code = Buffer.from(outputFiles[0].contents).toString("base64");
  return (await import(`data:text/javascript;base64,${code}`)).QUARTERS;
};

export const writeCards = async (dir) => {
  const cards = JSON.parse(await readFile(path.join(aws, "cards.json")));
  const texts = new Map(cards.map(({ id, ...text }) => [id, text]));
  const files = Object.fromEntries(
    (await quartersOf()).map(({ id, services }) => [
      id,
      Object.fromEntries(services.map(({ id }) => [id, texts.get(id)])),
    ]),
  );
  files.keywords = Object.fromEntries(
    cards.map(({ id, keywords }) => [id, keywords]),
  );

  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  await Promise.all(
    Object.entries(files).map(([name, content]) =>
      writeFile(path.join(dir, `${name}.json`), JSON.stringify(content)),
    ),
  );
};

// Puts each service's logo (src/towns/aws/logos.json) under the service's own
// name, so a card knows its address without being told.
export const writeLogos = async (dir) => {
  const logos = JSON.parse(await readFile(path.join(aws, "logos.json")));
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  await Promise.all(
    Object.entries(logos).map(([id, name]) =>
      copyFile(
        path.join(aws, "logos", `${name}.svg`),
        path.join(dir, `${id.replace("aws/", "")}.svg`),
      ),
    ),
  );
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await writeCards(path.join(root, "public/towns/aws/cards"));
  await writeLogos(path.join(root, "public/towns/aws/logos"));
}
