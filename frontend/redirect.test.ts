import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

// The CloudFront Function that retires this site (infra/modules/frontend,
// `redirect_to`). It runs in CloudFront's own JavaScript runtime, so its
// behaviour is checked here, rendered the way Terraform renders it.
const TARGET = "https://devops-city.nghuy.link/";

interface Response {
  statusCode: number;
  headers: Record<string, { value: string }>;
  body?: { encoding: string; data: string };
}

const handler = (() => {
  const source = readFileSync(
    path.resolve(__dirname, "../infra/modules/frontend/redirect.js.tftpl"),
    "utf8",
  ).replaceAll("${target}", TARGET);
  expect(source).not.toContain("${");
  const context: { handler?: (event: unknown) => Response } = {};
  vm.runInNewContext(`${source}\nthis.handler = handler;`, context);
  return context.handler!;
})();

const request = (uri: string) => handler({ request: { uri, querystring: {} } });

describe("the retiring redirect", () => {
  it.each([
    "/",
    "/?card=ssh",
    "/images/ssh-thumbnail.webp",
    "/manifest.webmanifest",
  ])("sends %s to the city, uncached", (uri) => {
    const response = request(uri);

    expect(response.statusCode).toBe(302);
    expect(response.headers.location.value).toBe(TARGET);
    expect(response.headers["cache-control"].value).toBe("no-store");
  });

  // A browser refuses a worker script that redirects, so an installed app
  // would keep its cached deck; it gets a worker that retires it instead.
  it("answers the service worker in place, as uncached JavaScript", () => {
    const response = request("/sw.js");

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"].value).toContain(
      "application/javascript",
    );
    expect(response.headers["cache-control"].value).toBe("no-cache");
  });

  it("serves a worker that clears the caches, unregisters and reloads", async () => {
    const worker = request("/sw.js").body!.data;
    const handlers = new Map<string, (event: unknown) => void>();
    const log: string[] = [];
    const client = {
      url: "https://tcg.nghuy.link/",
      navigate: vi.fn(async (url: string) => log.push(`navigate ${url}`)),
    };
    const self = {
      skipWaiting: vi.fn(),
      addEventListener: (type: string, fn: (event: unknown) => void) =>
        handlers.set(type, fn),
      registration: {
        unregister: async () => {
          log.push("unregister");
          return true;
        },
      },
      clients: { matchAll: async () => [client] },
    };
    const caches = {
      keys: async () => ["devops-tcg-abc", "devops-tcg-def"],
      delete: async (key: string) => {
        log.push(`delete ${key}`);
        return true;
      },
    };

    vm.runInNewContext(worker, { self, caches, Promise });

    handlers.get("install")!({});
    expect(self.skipWaiting).toHaveBeenCalled();

    let done: Promise<unknown> = Promise.resolve();
    handlers.get("activate")!({
      waitUntil: (promise: Promise<unknown>) => {
        done = promise;
      },
    });
    await done;

    expect(log).toEqual([
      "delete devops-tcg-abc",
      "delete devops-tcg-def",
      "unregister",
      "navigate https://tcg.nghuy.link/",
    ]);
  });
});
