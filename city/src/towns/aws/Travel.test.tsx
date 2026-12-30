import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CityScene } from "@/scene/CityScene";
import type { SceneState } from "@/components/useCityScene";
import { toScreen } from "@/lib/iso";
import { SPAWN } from "@/data/roads";
import { readAddress } from "@/lib/addresses";
import { ARRIVING_IN } from "@/components/Arrival";
import { AWS_GROUND, AWS_NAME, AWS_SPAWN } from "@/towns/aws/place";
import { CityShell } from "@/components/CityShell";
import { QUARTERS } from "@/towns/aws/services";
import { aws } from "@/towns/aws/town";
import cards from "@/towns/aws/cards.json";
import { forgetKeywords } from "@/towns/aws/ServiceDirectory";
import { forgetTexts } from "@/towns/aws/useServiceText";

// How the 3D city stands, and what is asked of it.
const world = vi.hoisted(() => ({
  state: { status: "off", scene: null } as {
    status: string;
    scene: unknown;
  },
  added: vi.fn(),
  unpacked: vi.fn(),
}));
vi.mock("@/components/useCityScene", () => ({
  useCityScene: () => world.state as SceneState,
}));
vi.mock("@/scene/unpack", () => ({ unpackAws: world.unpacked }));
vi.mock("@/towns/aws/stand", () => ({
  makeRoomFor: vi.fn(),
  showSkyline: vi.fn(() => "the blocks"),
  addTown: world.added,
}));

let answer: (() => Promise<Response>) | null = null;
const boxes = new Proxy(
  {},
  {
    get: () => ({ minX: 0, minY: 0, maxX: 1, maxY: 1 }),
  },
);
// The card texts always come, whatever becomes of the city.
const texts = Object.fromEntries(cards.map((card) => [card.id, card]));
const keywords = Object.fromEntries(
  cards.map((card) => [card.id, card.keywords]),
);
// Whether the words to search by come.
let worded = true;
const arrive = async () => ({ ok: true, json: async () => boxes }) as Response;

const settle = async (ms = 0) => {
  // The rest of the way there is chunks, which no fake clock brings.
  await act(async () => {
    await vi.dynamicImportSettled();
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};
const open = async (address: string) => {
  window.history.replaceState(null, "", address);
  const { town, id } = readAddress(window.location.pathname);
  render(<CityShell initialSelectedId={town === "aws" ? null : id} />);
  // The gate is a chunk of its own.
  await act(async () => {
    await import("@/towns/aws/gate");
    await import("@/towns/aws/town");
    await import("@/towns/aws/drawing");
  });
  await settle(200);
  await settle();
};
const button = (name: string) => screen.getByRole("button", { name });
const map = () => screen.getByRole("application");
const buildings = () => map().querySelectorAll("[data-building]");
const camera = () =>
  document.querySelector<SVGGElement>(".city-world")!.style.transform;
const robot = () => map().querySelector(".city-avatar")!;
const robotAt = (tile: { col: number; row: number }) => {
  const { x, y } = toScreen(tile);
  expect(robot().getAttribute("transform")).toBe(`translate(${x} ${y})`);
};
// Pans to the second city with the keys, from far out, where each goes far.
const panOver = () => {
  for (let i = 0; i < 8; i += 1) fireEvent.keyDown(map(), { key: "-" });
  for (let i = 0; i < 16; i += 1) {
    fireEvent.keyDown(map(), { key: "ArrowRight" });
    fireEvent.keyDown(map(), { key: "ArrowDown" });
  }
};
const goThere = async () => {
  fireEvent.click(button("Go to Cloud City"));
  await settle();
  await settle(2000);
};

// Two whole cities are drawn in each of these.
vi.setConfig({ testTimeout: 20_000 });

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      "setTimeout",
      "clearTimeout",
      "performance",
      "requestAnimationFrame",
      "cancelAnimationFrame",
    ],
  });
  Object.assign(window, { innerWidth: 1440, innerHeight: 800 });
  answer = arrive;
  world.state = { status: "off", scene: null };
  world.unpacked.mockReset().mockResolvedValue({});
  world.added.mockReset().mockResolvedValue(true);
  forgetTexts();
  worded = true;
  forgetKeywords();
  vi.stubGlobal("fetch", (url: string) =>
    url.endsWith("/keywords.json")
      ? worded
        ? Promise.resolve({ ok: true, json: async () => keywords } as Response)
        : Promise.reject(new Error("offline"))
      : url.startsWith("/towns/aws/cards/")
        ? Promise.resolve({ ok: true, json: async () => texts } as Response)
        : answer!(),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("a plain visit", () => {
  it("shows the way to the second city a moment after the map", async () => {
    window.history.replaceState(null, "", "/");
    render(<CityShell />);
    await settle(100);
    expect(buildings()).toHaveLength(99);
    expect(screen.queryByRole("button", { name: /^Go to/ })).toBeNull();
    await settle(100);
    await settle();
    expect(button("Go to Cloud City")).toBeInTheDocument();
    expect(document.querySelectorAll(".skyline")).toHaveLength(1);
    expect(buildings()).toHaveLength(99);
    expect(document.querySelector("[data-speed]")).toBeNull();
  });

  it("is not disturbed when that comes", async () => {
    window.history.replaceState(null, "", "/");
    render(<CityShell />);
    await settle(50);
    const dns = within(map()).getByRole("button", { name: "DNS" });
    dns.focus();
    const before = camera();
    await settle(200);
    await settle();
    expect(button("Go to Cloud City")).toBeInTheDocument();
    expect(dns).toHaveFocus();
    expect(camera()).toBe(before);
    expect(window.location.pathname).toBe("/");
  });

  it.each([1440, 390])(
    "leaves an open list alone when that comes, %ipx wide",
    async (innerWidth) => {
      Object.assign(window, { innerWidth });
      window.history.replaceState(null, "", "/");
      render(<CityShell />);
      await settle(50);
      fireEvent.click(button("All buildings"));
      const search = screen.getByRole("searchbox");
      search.focus();
      fireEvent.change(search, { target: { value: "dns" } });
      await settle(200);
      await settle();
      expect(document.querySelectorAll(".skyline")).toHaveLength(1);
      expect(screen.getByRole("searchbox")).toBe(search);
      expect(search).toHaveValue("dns");
      expect(search).toHaveFocus();

      // The next time it opens, it has both cities.
      const close =
        innerWidth === 390
          ? within(screen.getByRole("dialog")).getByRole("button", {
              name: "Close",
            })
          : button("All buildings");
      fireEvent.click(close);
      fireEvent.click(button("All buildings"));
      expect(button("Cloud City")).toBeInTheDocument();
    },
  );
});

describe("travelling to the second city", () => {
  it("goes there, and back", async () => {
    // An address from the trial goes on working.
    await open("/?aws=1");
    const before = camera();
    fireEvent.click(button("Go to Cloud City"));
    expect(camera()).not.toBe(before);
    expect(
      document.querySelector(".city-world")!.hasAttribute("data-travelling"),
    ).toBe(true);
    await settle(2000);

    expect(map()).toHaveAccessibleName("Cloud City map");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Cloud City",
    );
    expect(buildings()).toHaveLength(282);
    expect(within(map()).queryByRole("button", { name: "DNS" })).toBeNull();
    robotAt(AWS_SPAWN);
    expect(screen.getByText("Arrived in Cloud City.")).toBeInTheDocument();

    fireEvent.click(button("Go to DevOps City"));
    await settle(2000);
    expect(buildings()).toHaveLength(99);
    robotAt(SPAWN);
    expect(screen.getByText("Arrived in DevOps City.")).toBeInTheDocument();
  });

  it("changes cities halfway, over the empty desert", async () => {
    await open("/");
    fireEvent.click(button("Go to Cloud City"));
    await settle(300);
    expect(buildings()).toHaveLength(99);
    await settle(1000);
    expect(buildings()).toHaveLength(282);
  });

  it("shows the city that is not in front as blocks", async () => {
    await open("/");
    expect(document.querySelectorAll(".skyline")).toHaveLength(1);
    await goThere();
    expect(document.querySelectorAll(".skyline")).toHaveLength(1);
  });

  it("gets there by panning too", async () => {
    await open("/");
    panOver();
    await settle(2000);
    expect(buildings()).toHaveLength(282);
  });

  it("closes an open card first, and keeps the focus on the button", async () => {
    await open("/");
    fireEvent.click(within(map()).getByRole("button", { name: "DNS" }));
    button("Go to Cloud City").focus();
    fireEvent.click(button("Go to Cloud City"));
    expect(screen.queryByRole("article")).toBeNull();
    expect(window.location.pathname).toBe("/");
    await settle(2000);
    expect(button("Go to DevOps City")).toHaveFocus();
    expect(document.title).toBe("Cloud City");
  });

  it("hands the focus of a building that leaves to the map", async () => {
    await open("/");
    within(map()).getByRole("button", { name: "DNS" }).focus();
    await goThere();
    expect(map()).toHaveFocus();
  });

  it("keeps an open card's city in front", async () => {
    await open("/");
    fireEvent.click(within(map()).getByRole("button", { name: "DNS" }));
    await settle(1000);
    panOver();
    await settle(2000);
    expect(buildings()).toHaveLength(99);
    fireEvent.keyDown(document, { key: "Escape" });
    await settle(2000);
    expect(buildings()).toHaveLength(282);
    expect(map()).toHaveFocus();
  });
});

describe("when the way there goes wrong", () => {
  const FAILED =
    "Cloud City could not load. Check your connection and try again.";

  it("says so, keeps the blocks, and tries again", async () => {
    await open("/");
    answer = async () => new Response("", { status: 503 });
    await goThere();
    expect(screen.getByRole("status")).toHaveTextContent(FAILED);
    expect(document.querySelector(".skyline")).not.toBeNull();
    expect(buildings()).toHaveLength(99);

    answer = arrive;
    await goThere();
    expect(screen.queryByText(FAILED)).toBeNull();
    expect(buildings()).toHaveLength(282);
  });

  it("brings home whoever set out by the button, and tries again", async () => {
    await open("/");
    fireEvent.click(button("Show the whole city"));
    await settle(2000);
    const home = camera();
    answer = async () => new Response("", { status: 503 });
    fireEvent.click(button("Go to Cloud City"));
    expect(camera()).not.toBe(home);
    await settle(4000);
    expect(camera()).toBe(home);
    expect(screen.getByRole("status")).toHaveTextContent(FAILED);
    expect(buildings()).toHaveLength(99);

    answer = arrive;
    await goThere();
    expect(screen.queryByText(FAILED)).toBeNull();
    expect(buildings()).toHaveLength(282);
  });

  it("takes its message back once a building is opened", async () => {
    await open("/");
    answer = async () => new Response("", { status: 503 });
    await goThere();
    fireEvent.click(within(map()).getByRole("button", { name: "DNS" }));
    await settle(2000);
    expect(screen.queryByText(FAILED)).toBeNull();
  });

  it("leaves the map to a visitor who came by hand, or has left by hand", async () => {
    await open("/");
    answer = async () => new Response("", { status: 503 });
    panOver();
    const there = camera();
    await settle(4000);
    expect(camera()).toBe(there);
    expect(screen.getByRole("status")).toHaveTextContent(FAILED);

    let fail = () => {};
    answer = () => new Promise((_, no) => (fail = () => no(new Error("gone"))));
    fireEvent.click(button("Go to Cloud City"));
    await settle(2000);
    for (let i = 0; i < 16; i += 1) {
      fireEvent.keyDown(map(), { key: "ArrowLeft" });
      fireEvent.keyDown(map(), { key: "ArrowUp" });
    }
    const back = camera();
    fail();
    await settle(4000);
    expect(camera()).toBe(back);
  });

  it("moves nothing for a visitor who has turned back", async () => {
    await open("/");
    let come = () => {};
    answer = () => new Promise((resolve) => (come = () => resolve(arrive())));
    fireEvent.click(button("Go to Cloud City"));
    await settle(500);
    fireEvent.click(button("Go to DevOps City"));
    const home = camera();
    come();
    await settle(2000);
    expect(camera()).toBe(home);
    robotAt(SPAWN);
    expect(buildings()).toHaveLength(99);
    expect(button("Go to Cloud City")).toBeInTheDocument();
    expect(screen.queryByText(/^Arrived/)).toBeNull();
  });

  // Each calls off a service picked while its city is still on its way.
  it.each<[string, () => void]>([
    ["turned back", () => fireEvent.click(button("Go to DevOps City"))],
    [
      "closed the open card",
      () => fireEvent.keyDown(document, { key: "Escape" }),
    ],
    [
      "gone Back",
      () => {
        window.history.replaceState(null, "", "/");
        fireEvent.popState(window);
      },
    ],
  ])("forgets a picked service once its visitor has %s", async (_, away) => {
    await open("/");
    fireEvent.click(within(map()).getByRole("button", { name: "DNS" }));
    await settle(4000);
    let come = () => {};
    answer = () => new Promise((resolve) => (come = () => resolve(arrive())));
    fireEvent.click(button("All buildings"));
    fireEvent.click(button("Cloud City"));
    fireEvent.click(screen.getByRole("link", { name: "S3" }));
    await settle(500);
    if (_ === "turned back") {
      fireEvent.click(button("Go to Cloud City"));
      await settle(2000);
    }
    away();
    await settle(2000);
    const now = camera();
    come();
    await settle(3000);
    expect(screen.queryByRole("article")).toBeNull();
    expect(camera()).toBe(now);
    expect(buildings()).toHaveLength(99);
  });
});

describe("a service that did not come", () => {
  it("is forgotten once another building is picked", async () => {
    answer = async () => new Response("", { status: 503 });
    await open("/");
    const failed = /^Cloud City could not load/;
    fireEvent.click(button("All buildings"));
    fireEvent.click(button("Cloud City"));
    fireEvent.click(screen.getByRole("link", { name: "S3" }));
    await settle(100);
    expect(screen.getByText(failed)).toBeInTheDocument();
    fireEvent.click(within(map()).getByRole("button", { name: "DNS" }));
    await settle(100);
    expect(screen.queryByText(failed)).toBeNull();
  });
});

describe("with the 3D city", () => {
  const shineOn = vi.fn();
  const scene = () =>
    ({
      workshop: { shineOn },
      outlines: new Map(),
      follow: vi.fn(),
      setViewport: vi.fn(),
      setMoving: vi.fn(),
      followRobot: vi.fn(),
      lift: vi.fn(),
      refresh: vi.fn(),
      setTime: vi.fn(),
    }) as unknown as CityScene;

  it("rings an open service once its 3D has come, and stops for a lost scene", async () => {
    await open("/aws/s3/");
    await settle(1000);
    const lift = vi.fn();
    let stand = (_: boolean) => {};
    world.added.mockReturnValue(new Promise((resolve) => (stand = resolve)));
    world.state = {
      status: "ready",
      scene: { ...scene(), lift } as unknown as CityScene,
    };
    fireEvent.click(button("Zoom in"));
    await settle(100);
    lift.mockClear();
    stand(true);
    await settle(10);
    expect(lift).toHaveBeenCalledWith(["aws/s3"], ["aws/s3"]);

    const [signal] = world.unpacked.mock.calls[0] as [AbortSignal];
    expect(signal.aborted).toBe(false);
    world.state = { status: "off", scene: null };
    fireEvent.click(button("Zoom in"));
    await settle();
    expect(signal.aborted).toBe(true);
  });

  it("takes its pictures away once the 3D stands, whatever came first", async () => {
    let outlines = new Map<string, string>();
    // It takes a part a frame, so it stands after the map gave up its drawing.
    world.added.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      aws.buildings.forEach(({ id }) => outlines.set(id, "M0 0Z"));
      return true;
    });
    // At rest: a walking robot would make the map look again by itself.
    await open("/aws/");
    await settle(1000);
    const pictures = () =>
      map().querySelectorAll('[data-building^="aws/"] .building-art').length;
    expect(pictures()).toBe(282);
    const s3 = within(map()).getByRole("button", { name: "S3" });
    world.state = {
      status: "ready",
      scene: { ...scene(), outlines } as unknown as CityScene,
    };
    fireEvent.click(button("Zoom in"));
    s3.focus();
    await settle(500);
    expect(document.querySelector("[data-bare]")).not.toBeNull();
    await settle(1000);
    expect(pictures()).toBe(0);
    expect(s3).toHaveFocus();

    // The graphics are taken away, and come back.
    world.state = { status: "off", scene: null };
    fireEvent.click(button("Zoom in"));
    await settle(500);
    expect(pictures()).toBe(282);
    outlines = new Map();
    world.state = {
      status: "ready",
      scene: { ...scene(), outlines } as unknown as CityScene,
    };
    fireEvent.click(button("Zoom in"));
    await settle(500);
    await settle(1000);
    expect(pictures()).toBe(0);
  });

  it("arrives once the city stands there, and turns the sun to it", async () => {
    let stand = (_: boolean) => {};
    world.added.mockReturnValue(new Promise((resolve) => (stand = resolve)));
    world.state = { status: "ready", scene: scene() };
    await open("/");
    await goThere();
    expect(buildings()).toHaveLength(99);
    stand(true);
    await settle(10);
    expect(buildings()).toHaveLength(282);
    expect(shineOn).toHaveBeenLastCalledWith(AWS_GROUND);
    expect(world.added).toHaveBeenCalledTimes(1);
  });

  it("stands the city up in a scene that comes later", async () => {
    await open("/");
    await goThere();
    expect(world.added).not.toHaveBeenCalled();
    world.state = { status: "ready", scene: scene() };
    fireEvent.click(button("Zoom in"));
    await settle(2000);
    expect(world.added).toHaveBeenCalledTimes(1);
    expect(buildings()).toHaveLength(282);
  });

  it("draws the city it is in when the graphics are taken away", async () => {
    world.state = { status: "ready", scene: scene() };
    await open("/");
    await goThere();
    world.state = { status: "off", scene: null };
    fireEvent.click(button("Zoom in"));
    await settle(1000);
    expect(buildings()).toHaveLength(282);
    expect(map().querySelectorAll("[data-building] image")).toHaveLength(282);
  });

  it("needs no connection to draw a city it has already loaded", async () => {
    world.state = { status: "ready", scene: scene() };
    await open("/");
    await goThere();
    const s3 = within(map()).getByRole("button", { name: "S3" });
    s3.focus();
    answer = () => Promise.reject(new Error("offline"));
    world.state = { status: "off", scene: null };
    fireEvent.click(button("Zoom in"));
    await settle(1000);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(button("Go to DevOps City")).toBeInTheDocument();
    expect(s3).toHaveFocus();
  });

  it("stays in the drawn city when its 3D fails, and tries that again on the next journey", async () => {
    await open("/");
    await goThere();
    world.added.mockRejectedValueOnce(new Error("offline"));
    world.state = { status: "ready", scene: scene() };
    fireEvent.click(button("Zoom in"));
    await settle(1000);
    expect(world.added).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(buildings()).toHaveLength(282);

    fireEvent.click(button("Go to DevOps City"));
    await settle(3000);
    expect(buildings()).toHaveLength(99);
    shineOn.mockClear();
    await goThere();
    expect(world.added).toHaveBeenCalledTimes(2);
    expect(buildings()).toHaveLength(282);
    expect(shineOn).toHaveBeenLastCalledWith(AWS_GROUND);
  });

  it("casts its shadows once it stands there", async () => {
    await open("/");
    await goThere();
    let stand = (_: boolean) => {};
    world.added.mockReturnValue(new Promise((resolve) => (stand = resolve)));
    world.state = { status: "ready", scene: scene() };
    fireEvent.click(button("Zoom in"));
    await settle(1000);
    shineOn.mockClear();
    stand(true);
    await settle(100);
    expect(shineOn).toHaveBeenCalledWith(AWS_GROUND);
  });
});

describe("the speed readout", () => {
  it("is there for ?fps=1, and only then", async () => {
    await open("/?fps=1");
    await settle(4500);
    expect(document.querySelector("[data-speed]")).toHaveTextContent(
      /\d+ fps, longest \d+ ms/,
    );
  });

  it("is not there otherwise", async () => {
    await open("/");
    expect(document.querySelector("[data-speed]")).toBeNull();
  });
});

describe("a service's card", () => {
  const card = () => screen.getByRole("article");
  const pick = async (name: string) => {
    fireEvent.click(within(map()).getByRole("button", { name }));
    await settle(1000);
  };

  it("opens on the service, and Escape closes it", async () => {
    await open("/");
    await goThere();
    await pick("S3");
    expect(card()).toHaveAccessibleName("S3");
    expect(within(card()).getByRole("heading", { name: "S3" })).toHaveFocus();
    expect(within(card()).getByText("Storage")).toBeInTheDocument();
    expect(card()).toHaveTextContent("Amazon Simple Storage Service");
    fireEvent.click(within(card()).getByRole("button", { name: "Read more" }));
    expect(within(card()).getByText("Components")).toBeInTheDocument();
    expect(document.title).toBe("S3 · Cloud City");
    expect(window.location.pathname).toBe("/aws/s3/");

    fireEvent.keyDown(document, { key: "Escape" });
    await settle(100);
    expect(screen.queryByRole("article")).toBeNull();
    expect(within(map()).getByRole("button", { name: "S3" })).toHaveFocus();
  });

  it("goes round its quarter", async () => {
    const storage = QUARTERS.find(({ title }) => title === "Storage")!.services;
    await open("/");
    await goThere();
    await pick(storage.at(-1)!.name);
    const tour = within(card()).getByRole("navigation");
    fireEvent.click(within(card()).getByRole("button", { name: "Read more" }));
    fireEvent.click(within(tour).getAllByRole("button")[1]);
    expect(card()).toHaveAccessibleName(storage[0].name);
    // A card being read stays that way round the quarter.
    expect(within(card()).getByText("Components")).toBeInTheDocument();
    fireEvent.click(within(tour).getAllByRole("button")[0]);
    expect(card()).toHaveAccessibleName(storage.at(-1)!.name);
  });

  it("says when a service is closed to new customers", async () => {
    await open("/");
    await goThere();
    await pick("Cloud9");
    expect(card()).toHaveTextContent("No longer open to new customers.");
    await pick("S3");
    expect(card()).not.toHaveTextContent("No longer open to new customers.");
  });

  it("stays open when the graphics are taken away", async () => {
    world.state = {
      status: "ready",
      scene: {
        workshop: { shineOn: vi.fn() },
        outlines: new Map(),
        follow: vi.fn(),
        setViewport: vi.fn(),
        setMoving: vi.fn(),
        followRobot: vi.fn(),
        lift: vi.fn(),
        refresh: vi.fn(),
        setTime: vi.fn(),
      },
    };
    await open("/");
    await goThere();
    await pick("S3");
    world.state = { status: "off", scene: null };
    fireEvent.click(button("Zoom in"));
    await settle(1000);
    expect(map().querySelectorAll("[data-building] image")).toHaveLength(282);
    expect(card()).toHaveAccessibleName("S3");
  });

  it("takes a DevOps address's place, which Back brings back", async () => {
    await open("/");
    fireEvent.click(within(map()).getByRole("button", { name: "DNS" }));
    await settle(1000);
    expect(window.location.pathname).toBe("/b/dns/");
    fireEvent.click(button("All buildings"));
    fireEvent.click(button("Cloud City"));
    fireEvent.click(screen.getByRole("link", { name: "S3" }));
    await settle(1000);
    expect(card()).toHaveAccessibleName("S3");
    expect(window.location.pathname).toBe("/aws/s3/");

    window.history.replaceState(null, "", "/b/dns/");
    fireEvent.popState(window);
    await settle(1000);
    expect(card()).toHaveAccessibleName("DNS");
    expect(map()).toHaveAccessibleName("DevOps City map");
  });
});

describe("what leads from one city to the other", () => {
  const card = (name: string) => screen.getByRole("article", { name });
  const across = (name: string, city: string) =>
    within(within(card(name)).getByRole("region", { name: `In ${city}` }));
  const readMore = () => fireEvent.click(button("Read more"));

  it("leads from a card to its services and back", async () => {
    await open("/b/aws-lambda/");
    readMore();
    const lambda = across("AWS Lambda", "Cloud City").getByRole("link", {
      name: "Lambda",
    });
    expect(lambda).toHaveAttribute("href", "/aws/lambda/");
    fireEvent.click(lambda);
    await settle(2000);
    expect(card("Lambda")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/aws/lambda/");

    readMore();
    const back = across("Lambda", "DevOps City");
    expect(back.getAllByRole("link")).toHaveLength(2);
    const card1 = back.getByRole("link", { name: "AWS Lambda" });
    expect(card1).toHaveAttribute("href", "/b/aws-lambda/");
    fireEvent.click(card1);
    await settle(2000);
    expect(card("AWS Lambda")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/b/aws-lambda/");
  });

  it("has ten links for VPC, and no part for a service without any", async () => {
    await open("/aws/vpc/");
    await settle(1000);
    readMore();
    expect(across("VPC", "DevOps City").getAllByRole("link")).toHaveLength(10);
    await act(async () => {
      window.history.pushState(null, "", "/aws/s3/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await settle(1000);
    readMore();
    expect(
      within(card("S3")).queryByRole("region", { name: "In DevOps City" }),
    ).toBeNull();
  });

  it("leads there on a plain visit", async () => {
    await open("/b/aws-lambda/");
    readMore();
    expect(screen.getByText("In Cloud City")).toBeInTheDocument();
  });
});

describe("the second city's name and list", () => {
  const TAGLINE = "a guide to AWS services";
  const FOOT = "Cloud City is not affiliated with Amazon.";
  const type = (value: string) =>
    fireEvent.change(screen.getByRole("searchbox"), { target: { value } });

  it("says what it is, beside its name", async () => {
    await open("/");
    expect(screen.queryByText(TAGLINE)).toBeNull();
    await goThere();
    expect(
      within(screen.getByRole("heading", { level: 1 })).getByText(TAGLINE),
    ).toBeInTheDocument();
  });

  it("searches its services by keyword too, and has a line at its foot", async () => {
    await open("/");
    fireEvent.click(button("All buildings"));
    expect(screen.queryByText(FOOT)).toBeNull();
    fireEvent.click(button("Cloud City"));
    expect(screen.getByText(FOOT)).toBeInTheDocument();
    type("queue");
    expect(screen.queryByRole("link", { name: "SQS" })).toBeNull();
    await settle();
    expect(screen.getByRole("link", { name: "SQS" })).toBeInTheDocument();
  });

  it("goes on searching by name when the keywords do not come", async () => {
    worded = false;
    await open("/");
    fireEvent.click(button("All buildings"));
    fireEvent.click(button("Cloud City"));
    await settle();
    type("sqs");
    expect(screen.getByRole("link", { name: "SQS" })).toBeInTheDocument();
    // Back in the list, they are asked for again.
    worded = true;
    fireEvent.click(button("DevOps City"));
    fireEvent.click(button("Cloud City"));
    await settle();
    type("queue");
    expect(screen.getByRole("link", { name: "SQS" })).toBeInTheDocument();
  });
});

describe("opening on the second city", () => {
  const card = () => screen.getByRole("article", { name: "S3" });
  const openAt = async (address: string, id: string | null) => {
    window.history.replaceState(null, "", address);
    render(<CityShell arrival={{ id, preview: <p>What S3 is.</p> }} />);
    await act(async () => {
      await import("@/towns/aws/gate");
      await import("@/towns/aws/town");
      await import("@/towns/aws/drawing");
    });
  };
  const FAILED =
    "Cloud City could not load. Check your connection and try again.";

  it("shows what the page says until the city is there, and no journey", async () => {
    let come = () => {};
    answer = () => new Promise((resolve) => (come = () => resolve(arrive())));
    await openAt("/aws/s3/", "aws/s3");
    await settle(2000);
    expect(screen.getByText("What S3 is.")).toBeInTheDocument();
    expect(screen.getByText("Cloud City is loading…")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Cloud City",
    );
    expect(document.querySelector(".city-view")).toHaveAttribute("inert");

    come();
    await settle(100);
    expect(screen.queryByText("What S3 is.")).toBeNull();
    expect(document.querySelector(".city-view")).not.toHaveAttribute("inert");
    expect(
      document.querySelector(".city-world")!.hasAttribute("data-travelling"),
    ).toBe(false);
    await settle(1000);
    expect(card()).toBeInTheDocument();
    expect(within(card()).getByRole("heading", { name: "S3" })).toHaveFocus();
    expect(buildings()).toHaveLength(282);
    expect(button("Go to DevOps City")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/aws/s3/");
    expect(document.title).toBe("S3 · Cloud City");
  });

  it("shows the whole city at its own address", async () => {
    const replaced = vi.spyOn(window.history, "replaceState");
    await openAt("/aws/", null);
    await settle(1000);
    expect(buildings()).toHaveLength(282);
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.queryByText("What S3 is.")).toBeNull();
    expect(window.location.pathname).toBe("/aws/");
    // Straight there, without DevOps City in between.
    expect(replaced).not.toHaveBeenCalledWith(null, "", "/");
    replaced.mockRestore();
    robotAt(AWS_SPAWN);
  });

  it("keeps the page's words when the city does not come", async () => {
    answer = async () => new Response("", { status: 503 });
    await openAt("/aws/s3/", "aws/s3");
    await settle(100);
    expect(screen.getByText("What S3 is.")).toBeInTheDocument();
    expect(screen.getByText(FAILED)).toBeInTheDocument();
    fireEvent.click(button("Try again"));
    await settle(100);
    expect(screen.getByText(FAILED)).toBeInTheDocument();
    answer = arrive;
    fireEvent.click(button("Try again"));
    await settle(1000);
    expect(card()).toBeInTheDocument();
    expect(screen.queryByText(FAILED)).toBeNull();
  });

  it("goes to a service picked meanwhile, and says only what is true of it", async () => {
    answer = async () => new Response("", { status: 503 });
    await openAt("/aws/s3/", "aws/s3");
    await settle(100);
    answer = arrive;
    fireEvent.click(button("All buildings"));
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "sqs" },
    });
    fireEvent.click(screen.getByRole("link", { name: "SQS" }));
    expect(screen.queryByText("What S3 is.")).toBeNull();
    await settle(1000);
    expect(screen.getByRole("article")).toHaveAccessibleName("SQS");
  });

  it("shows the whole city for a service there is not", async () => {
    await open("/aws/nope/");
    await settle(1000);
    expect(buildings()).toHaveLength(282);
    expect(window.location.pathname).toBe("/aws/");
    fireEvent.click(button("Go to DevOps City"));
    await settle(3000);
    expect(buildings()).toHaveLength(99);
  });

  it("offers the first city instead", async () => {
    answer = async () => new Response("", { status: 503 });
    await openAt("/aws/s3/", "aws/s3");
    await settle(100);
    fireEvent.click(screen.getByRole("link", { name: "Go to DevOps City" }));
    await settle(100);
    expect(screen.queryByText("What S3 is.")).toBeNull();
    expect(buildings()).toHaveLength(99);
    expect(document.querySelector(".city-view")).not.toHaveAttribute("inert");
    expect(window.location.pathname + window.location.search).toBe("/");
    expect(document.title).toBe("DevOps City");
  });

  it("arrives from the first page too, which an app offline answers with", async () => {
    await open("/aws/s3/");
    await settle(1000);
    expect(card()).toBeInTheDocument();
    expect(buildings()).toHaveLength(282);
  });

  it("names the city as the city does itself", () =>
    expect(ARRIVING_IN).toBe(AWS_NAME));
});

describe("addresses", () => {
  const card = () => screen.getByRole("article");
  const here = () => window.location.pathname + window.location.search;
  // What Back and Forward do: the address changes, and the page is told.
  const comeBackTo = async (address: string, ms = 1000) => {
    window.history.replaceState(null, "", address);
    fireEvent.popState(window);
    await settle(ms);
  };
  const pick = async (name: string) => {
    fireEvent.click(within(map()).getByRole("button", { name }));
    await settle(1000);
  };

  it("follow the visitor from building to building and city to city", async () => {
    await open("/");
    const steps = window.history.length;
    await pick("DNS");
    expect(here()).toBe("/b/dns/");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(here()).toBe("/");
    expect(window.history.length).toBe(steps + 2);

    await goThere();
    // Not a step of its own for Back.
    expect(here()).toBe("/aws/");
    expect(window.history.length).toBe(steps + 2);
    await pick("S3");
    expect(here()).toBe("/aws/s3/");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(here()).toBe("/aws/");
    fireEvent.click(button("Go to DevOps City"));
    await settle(3000);
    expect(here()).toBe("/");
  });

  it("take Back and Forward from one city to the other", async () => {
    await open("/");
    await goThere();
    await pick("S3");
    await comeBackTo("/aws/");
    expect(screen.queryByRole("article")).toBeNull();
    expect(buildings()).toHaveLength(282);

    await comeBackTo("/", 4000);
    expect(buildings()).toHaveLength(99);
    robotAt(SPAWN);
    expect(button("Go to Cloud City")).toBeInTheDocument();
    expect(here()).toBe("/");

    const steps = window.history.length;
    await comeBackTo("/aws/s3/", 3000);
    expect(card()).toHaveAccessibleName("S3");
    expect(map()).toHaveAccessibleName("Cloud City map");
    expect(window.history.length).toBe(steps);

    await comeBackTo("/b/dns/");
    expect(card()).toHaveAccessibleName("DNS");
    expect(map()).toHaveAccessibleName("DevOps City map");
    await comeBackTo("/aws/", 3000);
    expect(screen.queryByRole("article")).toBeNull();
    expect(buildings()).toHaveLength(282);
  });

  it("take a quick Back and Forward to where the last one leads", async () => {
    await open("/aws/");
    await settle(1000);
    await comeBackTo("/", 300);
    await comeBackTo("/aws/", 3000);
    expect(buildings()).toHaveLength(282);
    expect(here()).toBe("/aws/");
    // Back in one city, a Back within it moves nothing.
    const before = camera();
    await comeBackTo("/aws/", 3000);
    expect(camera()).toBe(before);
  });

  it("keep Back's building when a service comes too late", async () => {
    await open("/");
    let come = () => {};
    answer = () => new Promise((resolve) => (come = () => resolve(arrive())));
    fireEvent.click(button("All buildings"));
    fireEvent.click(button("Cloud City"));
    fireEvent.click(screen.getByRole("link", { name: "S3" }));
    await comeBackTo("/b/dns/");
    come();
    await settle(3000);
    expect(card()).toHaveAccessibleName("DNS");
    expect(here()).toBe("/b/dns/");
  });
});

describe("finding a service", () => {
  const search = () => screen.getByRole("searchbox");

  it("lists either city", async () => {
    await open("/");
    fireEvent.click(button("All buildings"));
    expect(button("DevOps City")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("99 buildings")).toBeInTheDocument();
    fireEvent.click(button("Cloud City"));
    expect(button("Cloud City")).toHaveAttribute("aria-pressed", "true");
    expect(button("DevOps City")).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("282 buildings")).toBeInTheDocument();
    // The switch keeps the focus, for whoever pressed it with a key.
    button("DevOps City").focus();
    fireEvent.click(button("DevOps City"));
    expect(button("DevOps City")).toHaveFocus();
    // What was typed is looked for in the other city.
    fireEvent.change(search(), { target: { value: "lambda" } });
    fireEvent.click(button("Cloud City"));
    expect(search()).toHaveValue("lambda");
    expect(screen.getByRole("link", { name: "Lambda" })).toHaveAttribute(
      "href",
      "/aws/lambda/",
    );
    // Looking at the list moves nothing.
    expect(buildings()).toHaveLength(99);
  });

  it("opens the best match, and brings its city to the front", async () => {
    await open("/");
    fireEvent.click(button("All buildings"));
    fireEvent.click(button("Cloud City"));
    fireEvent.change(search(), { target: { value: "s3" } });
    fireEvent.submit(search());
    await settle(1000);
    expect(screen.getByRole("article")).toHaveAccessibleName("S3");
    expect(map()).toHaveAccessibleName("Cloud City map");
    const { col, row } = aws.roads.doors.get("aws/s3")!;
    await settle(4000);
    robotAt({ col, row });

    fireEvent.click(button("DevOps City"));
    fireEvent.change(search(), { target: { value: "" } });
    fireEvent.click(screen.getByRole("link", { name: /^DNS/ }));
    await settle(1000);
    expect(screen.getByRole("article")).toHaveAccessibleName("DNS");
    expect(map()).toHaveAccessibleName("DevOps City map");
    expect(window.location.pathname).toBe("/b/dns/");
  });

  it("says when it cannot be reached, and tries again", async () => {
    await open("/");
    answer = async () => new Response("", { status: 503 });
    fireEvent.click(button("All buildings"));
    fireEvent.click(button("Cloud City"));
    fireEvent.click(screen.getByRole("link", { name: "S3" }));
    await settle(1000);
    expect(screen.getByRole("status")).toHaveTextContent("could not load");
    expect(screen.queryByRole("article")).toBeNull();
    answer = arrive;
    fireEvent.click(screen.getByRole("link", { name: "S3" }));
    await settle(1000);
    expect(screen.getByRole("article")).toHaveAccessibleName("S3");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
