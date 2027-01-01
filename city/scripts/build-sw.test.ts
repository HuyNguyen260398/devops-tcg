import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  buildServiceWorker,
  collectPrecache,
  renderServiceWorker,
} from "./build-sw.mjs";

let outDir: string;

const put = async (relative: string, content: string) => {
  const file = path.join(outDir, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
};

beforeEach(async () => {
  outDir = await mkdtemp(path.join(tmpdir(), "build-sw-"));
  await put("index.html", "<html></html>");
  await put("404.html", "missing");
  await put("404/index.html", "missing");
  await put("b/dns/index.html", "<html>dns</html>");
  await put("_next/static/chunks/app/b/[id]/page-abc.js", "route chunk");
  await put("_next/static/chunks/app-abc.js", "chunk");
  await put("images/ssh-sketch.svg", "webp");
  await put("images/ATTRIBUTION.md", "licence");
  await put("fonts/OFL.txt", "licence");
  await put("icons/icon-192.png", "png");
  await put("icons/app-icon.svg", "<svg/>");
  await put("sw.js", "old worker");
  await put("sitemap.xml", "<urlset/>");
  await put("robots.txt", "User-Agent: *");
});

afterEach(async () => {
  await rm(outDir, { recursive: true, force: true });
});

describe("collectPrecache", () => {
  it("lists every page asset, each page keyed by its folder", async () => {
    const { urls } = await collectPrecache(outDir);

    expect(urls).toEqual([
      "/",
      "/_next/static/chunks/app-abc.js",
      "/_next/static/chunks/app/b/%5Bid%5D/page-abc.js",
      "/b/dns/",
      "/icons/icon-192.png",
      "/images/ssh-sketch.svg",
    ]);
  });

  it("changes version when any file's content changes", async () => {
    const before = (await collectPrecache(outDir)).version;
    expect((await collectPrecache(outDir)).version).toBe(before);

    await put("images/ssh-sketch.svg", "new art");
    expect((await collectPrecache(outDir)).version).not.toBe(before);
  });
});

describe("the second city's files", () => {
  const FILES = [
    "_next/static/chunks/town-aws.0a1.js",
    "_next/static/chunks/town-aws-gate.0a2.js",
    "_next/static/chunks/town-aws-worker.0a3.js",
    "_next/static/media/aws.0a4.model",
    "towns/aws/boxes.json",
    "towns/aws/shape-1.svg",
    "towns/aws/cards/storage.json",
    "aws/index.html",
    "aws/s3/index.html",
    "aws/s3/index.txt",
    "_next/static/chunks/app/aws/page-0a6.js",
    "_next/static/chunks/app/aws/[id]/page-0a7.js",
  ];

  it("are not fetched for a visitor who never goes there, but the way is", async () => {
    const before = await collectPrecache(outDir);
    await Promise.all(FILES.map((file) => put(file, "new")));
    await put("_next/static/media/city.0a5.model", "the first city");
    const { urls } = await collectPrecache(outDir);
    expect(urls).toEqual(
      [
        ...before.urls,
        "/_next/static/chunks/town-aws-gate.0a2.js",
        "/_next/static/media/city.0a5.model",
      ].sort(),
    );
  });

  it.each(FILES)("make a new worker when they change: %s", async (file) => {
    await put(file, "one");
    const { version } = await collectPrecache(outDir);
    await put(file, "another");
    expect((await collectPrecache(outDir)).version).not.toBe(version);
  });
});

describe("renderServiceWorker", () => {
  it("inlines the version and the list", () => {
    const rendered = renderServiceWorker(
      'const V = "__SW_VERSION__"; const P = __SW_PRECACHE__;',
      { urls: ["/", "/a.js"], version: "abc123" },
    );

    expect(rendered).toContain('const V = "abc123"');
    expect(rendered).toContain('"/a.js"');
    expect(rendered).not.toContain("__SW_");
  });

  // String.replace treats $& and $' in a replacement string as patterns, so a
  // file name carrying one would splice template text into the list.
  it("inlines file names containing $ patterns verbatim", () => {
    const rendered = renderServiceWorker(
      'const V = "__SW_VERSION__"; const P = __SW_PRECACHE__;',
      { urls: ["/images/a$&b$'c.webp"], version: "v$&" },
    );

    expect(rendered).toContain('"/images/a$&b$\'c.webp"');
    expect(rendered).toContain('const V = "v$&"');
  });

  it("refuses a template that has lost a placeholder", () => {
    expect(() =>
      renderServiceWorker("const V = 1;", { urls: [], version: "x" }),
    ).toThrow(/placeholder/);
  });
});

describe("buildServiceWorker", () => {
  it("writes a worker that precaches the export", async () => {
    const { version } = await buildServiceWorker(outDir);
    const worker = await readFile(path.join(outDir, "sw.js"), "utf8");

    expect(worker).toContain(`const VERSION = "${version}"`);
    expect(worker).toContain('"/images/ssh-sketch.svg"');
    expect(worker).not.toContain('"/sw.js",');
  });
});
