// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderServiceWorker } from "./build-sw.mjs";

const ORIGIN = "https://city.nghuy.link";

interface FakeRequest {
  readonly method: string;
  readonly url: string;
  readonly mode?: string;
}

// The worker addresses its cache by URL, so the fake keys entries by path and
// query, and drops the query only when asked to — the one option it uses.
const keyOf = (input: string | FakeRequest, ignoreSearch = false) => {
  const url = new URL(typeof input === "string" ? input : input.url, ORIGIN);
  return ignoreSearch ? url.pathname : url.pathname + url.search;
};

const fakeCaches = (
  initial: Record<string, Record<string, string>>,
  log: string[],
) => {
  const store = new Map<string, Map<string, Response>>(
    Object.entries(initial).map(([name, entries]) => [
      name,
      new Map(
        Object.entries(entries).map(([url, body]) => [url, new Response(body)]),
      ),
    ]),
  );

  const open = async (name: string) => {
    if (!store.has(name)) store.set(name, new Map());
    const entries = store.get(name)!;

    return {
      match: async (
        request: string | FakeRequest,
        options?: { ignoreSearch?: boolean },
      ) => {
        const wanted = keyOf(request, options?.ignoreSearch);
        for (const [url, response] of entries) {
          if (keyOf(url, options?.ignoreSearch) === wanted) return response;
        }
        return undefined;
      },
      put: async (request: string | FakeRequest, response: Response) => {
        entries.set(keyOf(request), response);
      },
      addAll: async (requests: Request[]) => {
        log.push(`addAll ${name}`);
        for (const request of requests) {
          log.push(`  ${keyOf(request.url)} cache=${request.cache}`);
          entries.set(keyOf(request.url), new Response("precached"));
        }
      },
    };
  };

  return {
    store,
    api: {
      open,
      keys: async () => [...store.keys()],
      delete: async (name: string) => store.delete(name),
    },
  };
};

// A worker resolves a relative Request against its own location; Node's
// Request has no base, so the harness supplies the one a deployed worker has.
class WorkerRequest extends Request {
  constructor(input: string, init?: RequestInit) {
    super(new URL(input, ORIGIN), init);
  }
}

const startWorker = (
  initial: Record<string, Record<string, string>>,
  fetchImpl: (request: FakeRequest) => Promise<Response>,
  urls: readonly string[] = ["/"],
) => {
  const template = readFileSync(
    path.resolve(__dirname, "sw-template.js"),
    "utf8",
  );
  const handlers = new Map<string, (event: unknown) => void>();
  // One timeline for cache writes and lifecycle calls, so a test can assert
  // their order.
  const log: string[] = [];
  const caches = fakeCaches(initial, log);
  const fetch = vi.fn(fetchImpl);
  const self = {
    location: { origin: ORIGIN },
    clients: { claim: vi.fn(async () => undefined) },
    skipWaiting: vi.fn(async () => {
      log.push("skipWaiting");
    }),
    addEventListener: (type: string, handler: (event: unknown) => void) =>
      handlers.set(type, handler),
  };

  vm.runInNewContext(renderServiceWorker(template, { urls, version: "new" }), {
    self,
    caches: caches.api,
    fetch,
    URL,
    Request: WorkerRequest,
    Response,
    Promise,
    // Read through globalThis so a test's fake timers reach the worker.
    setTimeout: (...args: Parameters<typeof setTimeout>) =>
      globalThis.setTimeout(...args),
    clearTimeout: (id: ReturnType<typeof setTimeout>) =>
      globalThis.clearTimeout(id),
  });

  const dispatch = (type: string, request?: FakeRequest) => {
    const waits: Promise<unknown>[] = [];
    let response: Promise<Response> | undefined;

    handlers.get(type)!({
      request,
      waitUntil: (promise: Promise<unknown>) => waits.push(promise),
      respondWith: (promise: Promise<Response>) => {
        response = promise;
      },
    });

    return { settled: Promise.all(waits), response };
  };

  return { caches: caches.store, fetch, dispatch, log };
};

afterEach(() => {
  vi.useRealTimers();
});

const text = async (response: Response | undefined) => response?.text();

describe("the service worker", () => {
  // An installed app updated by a deploy: the old deck's cache goes, the new
  // one stays, and a cache some other script on the origin owns is not ours.
  it("keeps only its own cache once activated", async () => {
    const worker = startWorker(
      { "devops-city-old": {}, "devops-city-new": {}, "other-app": {} },
      async () => new Response(""),
    );

    await worker.dispatch("activate").settled;

    expect([...worker.caches.keys()]).toEqual(["devops-city-new", "other-app"]);
  });

  it("leaves non-GET, cross-origin and its own script to the network", () => {
    const worker = startWorker({}, async () => new Response(""));

    for (const request of [
      { method: "POST", url: `${ORIGIN}/` },
      { method: "GET", url: "https://example.com/x" },
      { method: "GET", url: `${ORIGIN}/sw.js` },
    ]) {
      expect(worker.dispatch("fetch", request).response).toBeUndefined();
    }
    expect(worker.fetch).not.toHaveBeenCalled();
  });

  // A shared link or a launcher shortcut carries a query; offline, the cached
  // shell must still answer it.
  it("falls back to the cached shell for an offline navigation with a query", async () => {
    const worker = startWorker({ "devops-city-new": { "/": "shell" } }, () =>
      Promise.reject(new TypeError("Failed to fetch")),
    );

    const { response } = worker.dispatch("fetch", {
      method: "GET",
      url: `${ORIGIN}/?from=share`,
      mode: "navigate",
    });

    expect(await (await response!).text()).toBe("shell");
  });

  it("caches a missed static asset but not an arbitrary path", async () => {
    const worker = startWorker(
      { "devops-city-new": {} },
      async () => new Response("fresh", { status: 200 }),
    );

    for (const url of [`${ORIGIN}/_next/static/x.js`, `${ORIGIN}/other.json`]) {
      const { response } = worker.dispatch("fetch", { method: "GET", url });
      expect(await (await response!).text()).toBe("fresh");
    }

    expect([...worker.caches.get("devops-city-new")!.keys()]).toEqual([
      "/_next/static/x.js",
    ]);
  });

  // A worker that installed while the edge still served an old shell would
  // otherwise keep it until the next deploy; an online launch repairs it.
  it("refreshes the cached shell from an online launch", async () => {
    const worker = startWorker(
      { "devops-city-new": { "/": "old shell" } },
      async () => new Response("new shell", { status: 200 }),
    );

    const { response } = worker.dispatch("fetch", {
      method: "GET",
      url: `${ORIGIN}/?from=share`,
      mode: "navigate",
    });

    expect(await text(await response)).toBe("new shell");
    expect(await text(worker.caches.get("devops-city-new")!.get("/"))).toBe(
      "new shell",
    );
  });

  it("never caches a failed navigation as the shell", async () => {
    const worker = startWorker(
      { "devops-city-new": { "/": "old shell" } },
      async () => new Response("bad gateway", { status: 502 }),
    );

    const { response } = worker.dispatch("fetch", {
      method: "GET",
      url: `${ORIGIN}/`,
      mode: "navigate",
    });

    expect((await response)!.status).toBe(502);
    expect(await text(worker.caches.get("devops-city-new")!.get("/"))).toBe(
      "old shell",
    );
  });

  // On a train the signal is more often weak than absent: a request that never
  // answers must not keep the installed app on a blank launch.
  it("opens the cached shell when the network stalls", async () => {
    vi.useFakeTimers();
    const worker = startWorker(
      { "devops-city-new": { "/": "shell" } },
      () => new Promise<Response>(() => undefined),
    );

    const { response } = worker.dispatch("fetch", {
      method: "GET",
      url: `${ORIGIN}/`,
      mode: "navigate",
    });
    await vi.advanceTimersByTimeAsync(3000);

    expect(await text(await response)).toBe("shell");
  });

  it("waits out a slow network when there is no shell to fall back to", async () => {
    vi.useFakeTimers();
    const worker = startWorker(
      { "devops-city-new": {} },
      () =>
        new Promise<Response>((resolve) =>
          globalThis.setTimeout(() => resolve(new Response("late")), 5000),
        ),
    );

    let settled = false;
    const { response } = worker.dispatch("fetch", {
      method: "GET",
      url: `${ORIGIN}/`,
      mode: "navigate",
    });
    void response!.then(() => {
      settled = true;
    });

    await vi.advanceTimersByTimeAsync(3000);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(2000);
    expect(await text(await response)).toBe("late");
  });

  // The precache must be the deployed export, not whatever the browser's HTTP
  // cache held, and the new worker may take over only once all of it is in.
  it("precaches the export past the HTTP cache before taking over", async () => {
    const worker = startWorker({}, async () => new Response(""), [
      "/",
      "/_next/static/chunks/app.js",
    ]);

    await worker.dispatch("install").settled;

    expect(worker.log).toEqual([
      "addAll devops-city-new",
      "  / cache=reload",
      "  /_next/static/chunks/app.js cache=reload",
      "skipWaiting",
    ]);
  });

  // Every building has its own page; offline, a deep link opens that page,
  // not the bare map.
  it("answers an offline deep link with that building's page", async () => {
    const worker = startWorker(
      { "devops-city-new": { "/": "map", "/b/dns/": "dns page" } },
      () => Promise.reject(new TypeError("Failed to fetch")),
    );

    const { response } = worker.dispatch("fetch", {
      method: "GET",
      url: `${ORIGIN}/b/dns/`,
      mode: "navigate",
    });

    expect(await text(await response)).toBe("dns page");
  });

  it("answers an unknown offline address with the map", async () => {
    const worker = startWorker({ "devops-city-new": { "/": "map" } }, () =>
      Promise.reject(new TypeError("Failed to fetch")),
    );

    const { response } = worker.dispatch("fetch", {
      method: "GET",
      url: `${ORIGIN}/b/nowhere/`,
      mode: "navigate",
    });

    expect(await text(await response)).toBe("map");
  });

  it("refreshes a building's page but never caches an unknown one", async () => {
    const worker = startWorker(
      { "devops-city-new": { "/": "map", "/b/dns/": "old dns" } },
      async () => new Response("fresh", { status: 200 }),
    );

    for (const url of [`${ORIGIN}/b/dns/`, `${ORIGIN}/b/nowhere/`]) {
      const { response } = worker.dispatch("fetch", {
        method: "GET",
        url,
        mode: "navigate",
      });
      expect(await text(await response)).toBe("fresh");
    }

    const cache = worker.caches.get("devops-city-new")!;
    expect(await text(cache.get("/b/dns/"))).toBe("fresh");
    expect(cache.has("/b/nowhere/")).toBe(false);
  });

  // The second city is not precached, so whoever goes there once has it
  // offline from then on.
  it("keeps the second city's files once they are fetched", async () => {
    const worker = startWorker(
      { "devops-city-new": { "/": "map" } },
      async () => new Response("a picture", { status: 200 }),
    );
    const { response } = worker.dispatch("fetch", {
      method: "GET",
      url: `${ORIGIN}/towns/aws/shape-1.svg`,
    });
    expect(await text(await response)).toBe("a picture");
    const cache = worker.caches.get("devops-city-new")!;
    expect(cache.has("/towns/aws/shape-1.svg")).toBe(true);
  });

  // Nor are its pages: one that was opened opens again.
  it("keeps a service's page once it is opened, if it is one", async () => {
    let status = 200;
    const worker = startWorker(
      { "devops-city-new": { "/": "map" } },
      async () => new Response("a page", { status }),
    );
    const open = async (path: string) => {
      const { response } = worker.dispatch("fetch", {
        method: "GET",
        url: ORIGIN + path,
        mode: "navigate",
      });
      expect(await text(await response)).toBe("a page");
    };
    await open("/aws/s3/?fps=1");
    status = 404;
    await open("/aws/nope/");
    expect([...worker.caches.get("devops-city-new")!.keys()]).toEqual([
      "/",
      "/aws/s3/",
    ]);
  });
});
