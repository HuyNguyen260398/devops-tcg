import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CityScene } from "@/scene/CityScene";
import type { SceneState } from "@/components/useCityScene";
import { toScreen } from "@/lib/iso";
import { SPAWN } from "@/data/roads";
import { AWS_GROUND, AWS_SPAWN } from "@/towns/aws/place";
import { CityShell } from "@/components/CityShell";

// How the 3D city stands, and what is asked of it.
const world = vi.hoisted(() => ({
  state: { status: "off", scene: null } as {
    status: string;
    scene: unknown;
  },
  added: vi.fn(),
}));
vi.mock("@/components/useCityScene", () => ({
  useCityScene: () => world.state as SceneState,
}));
vi.mock("@/scene/unpack", () => ({ unpackAws: async () => ({}) }));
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
  render(<CityShell />);
  // The gate is a chunk of its own.
  await act(async () => {
    await import("@/towns/aws/gate");
    await import("@/towns/aws/town");
    await import("@/towns/aws/drawing");
  });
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
const goThere = async () => {
  fireEvent.click(button("Go to Cloud City"));
  await settle();
  await settle(2000);
};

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
  world.added.mockReset().mockResolvedValue(true);
  vi.stubGlobal("fetch", () => answer!());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("without ?aws=1", () => {
  it("has one city, and no way to another", async () => {
    await open("/");
    expect(screen.queryByRole("button", { name: /^Go to/ })).toBeNull();
    expect(buildings()).toHaveLength(99);
    expect(document.querySelector("[data-speed]")).toBeNull();
  });
});

describe("travelling to the second city", () => {
  it("goes there, and back", async () => {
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
    await open("/?aws=1");
    fireEvent.click(button("Go to Cloud City"));
    await settle(300);
    expect(buildings()).toHaveLength(99);
    await settle(1000);
    expect(buildings()).toHaveLength(282);
  });

  it("shows the city that is not in front as blocks", async () => {
    await open("/?aws=1");
    expect(document.querySelectorAll(".skyline")).toHaveLength(1);
    await goThere();
    expect(document.querySelectorAll(".skyline")).toHaveLength(1);
  });

  it("gets there by panning too", async () => {
    await open("/?aws=1");
    for (let i = 0; i < 60; i += 1) {
      fireEvent.keyDown(map(), { key: "ArrowRight" });
      fireEvent.keyDown(map(), { key: "ArrowDown" });
    }
    await settle(2000);
    expect(buildings()).toHaveLength(282);
  });

  it("closes an open card first, and keeps the focus on the button", async () => {
    await open("/?aws=1");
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
    await open("/?aws=1");
    within(map()).getByRole("button", { name: "DNS" }).focus();
    await goThere();
    expect(map()).toHaveFocus();
  });

  it("keeps an open card's city in front", async () => {
    await open("/?aws=1");
    fireEvent.click(within(map()).getByRole("button", { name: "DNS" }));
    await settle(1000);
    for (let i = 0; i < 120; i += 1) {
      fireEvent.keyDown(map(), { key: "ArrowRight" });
      fireEvent.keyDown(map(), { key: "ArrowDown" });
    }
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
    await open("/?aws=1");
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

  it("moves nothing for a visitor who has turned back", async () => {
    await open("/?aws=1");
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

  it("arrives once the city stands there, and turns the sun to it", async () => {
    let stand = (_: boolean) => {};
    world.added.mockReturnValue(new Promise((resolve) => (stand = resolve)));
    world.state = { status: "ready", scene: scene() };
    await open("/?aws=1");
    await goThere();
    expect(buildings()).toHaveLength(99);
    stand(true);
    await settle(10);
    expect(buildings()).toHaveLength(282);
    expect(shineOn).toHaveBeenLastCalledWith(AWS_GROUND);
    expect(world.added).toHaveBeenCalledTimes(1);
  });

  it("stands the city up in a scene that comes later", async () => {
    await open("/?aws=1");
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
    await open("/?aws=1");
    await goThere();
    world.state = { status: "off", scene: null };
    fireEvent.click(button("Zoom in"));
    await settle(1000);
    expect(buildings()).toHaveLength(282);
    expect(map().querySelectorAll("[data-building] image")).toHaveLength(282);
  });
});

describe("the speed readout", () => {
  it("is there for ?fps=1, and only then", async () => {
    await open("/?aws=1&fps=1");
    await settle(4500);
    expect(document.querySelector("[data-speed]")).toHaveTextContent(
      /\d+ fps, longest \d+ ms/,
    );
  });

  it("is not there otherwise", async () => {
    await open("/?aws=1");
    expect(document.querySelector("[data-speed]")).toBeNull();
  });
});
