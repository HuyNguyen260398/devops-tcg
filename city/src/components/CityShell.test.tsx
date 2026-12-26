import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { conceptCards } from "@devops/concepts";
import { idFromPath, pathFor } from "@/data/placements";
import { SPAWN } from "@/data/roads";
import { toScreen, type TilePoint } from "@/lib/iso";
import { DOORS, buildingsAtDoor, isRoad } from "@/lib/roads";
import { buildingById } from "@/lib/world";
import { CityShell } from "./CityShell";

const map = () => screen.getByRole("application", { name: "DevOps City map" });
const building = (name: string) => within(map()).getByRole("button", { name });

const setWidth = (width: number) => {
  Object.assign(window, { innerWidth: width, innerHeight: 800 });
};

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  // Each frame lands ten seconds after the last, so a robot's walk ends on
  // its second frame. The traffic asks for frames for ever, so a frame
  // requested from inside a frame past a few deep is dropped.
  let now = 0;
  let depth = 0;
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    if (depth > 4) return 0;
    now += 10_000;
    depth++;
    try {
      callback(now);
    } finally {
      depth--;
    }
    return 0;
  });
});

describe("city shell on a wide screen", () => {
  beforeEach(() => setWidth(1440));

  it("opens a building's card over the map, not beside it", () => {
    render(<CityShell />);

    fireEvent.click(building("DNS"));

    const panel = screen.getByRole("article", { name: "DNS" });
    expect(panel.closest(".building-popover")).not.toBeNull();
    expect(panel.closest("aside")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(building("DNS")).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", { level: 2, name: "DNS" }),
    ).toHaveFocus();
  });

  it("opens as a peek and reads more on request", () => {
    render(<CityShell />);
    fireEvent.click(building("DNS"));
    const panel = () => screen.getByRole("article", { name: "DNS" });

    expect(
      within(panel()).queryByRole("region", { name: "Components" }),
    ).toBeNull();

    fireEvent.click(within(panel()).getByRole("button", { name: "Read more" }));

    expect(
      within(panel()).getByRole("region", { name: "Components" }),
    ).toBeInTheDocument();
  });

  it("keeps reading more along the district, and folds for a new pick", () => {
    render(<CityShell />);
    fireEvent.click(building("DNS"));
    fireEvent.click(screen.getByRole("button", { name: "Read more" }));

    fireEvent.click(screen.getByRole("button", { name: "Proxy →" }));
    expect(
      within(screen.getByRole("article", { name: "Proxy" })).getByRole(
        "button",
        { name: "Show less" },
      ),
    ).toBeInTheDocument();

    fireEvent.click(building("Kafka"));
    expect(
      within(screen.getByRole("article", { name: "Kafka" })).getByRole(
        "button",
        { name: "Read more" },
      ),
    ).toBeInTheDocument();
  });

  it("flies the camera to a picked building", () => {
    render(<CityShell />);
    const world = () =>
      document.querySelector<SVGGElement>(".city-world")?.style.transform;
    const before = world();

    fireEvent.click(building("Kafka"));

    expect(world()).not.toBe(before);
    expect(
      document.querySelector(".city-world")?.hasAttribute("data-flying"),
    ).toBe(true);
  });

  it("walks the district and wraps at both ends", () => {
    render(<CityShell />);
    fireEvent.click(building("DNS"));

    fireEvent.click(screen.getByRole("button", { name: "← gRPC" }));
    expect(screen.getByRole("article", { name: "gRPC" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "DNS →" }));
    expect(screen.getByRole("article", { name: "DNS" })).toBeInTheDocument();
  });

  it("closes on Escape and hands focus back to the building", () => {
    render(<CityShell />);
    fireEvent.click(building("Kafka"));

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("article")).toBeNull();
    expect(building("Kafka")).toHaveFocus();
  });

  it("closes from the panel's button", () => {
    render(<CityShell />);
    fireEvent.click(building("Kafka"));

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("article")).toBeNull();
  });

  it("opens on a building it was given", async () => {
    render(<CityShell initialSelectedId="redis" />);

    expect(
      await screen.findByRole("article", { name: "Redis" }),
    ).toBeInTheDocument();
    expect(building("Redis")).toHaveAttribute("aria-pressed", "true");
  });
});

describe("city shell on a phone", () => {
  beforeEach(() => setWidth(320));

  it("opens a building's card over the map, not in a sheet", () => {
    render(<CityShell />);

    fireEvent.click(building("DNS"));

    const panel = screen.getByRole("article", { name: "DNS" });
    expect(panel.closest(".building-popover")).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes the card on Escape and hands focus back to the building", () => {
    render(<CityShell />);
    act(() => building("DNS").focus());
    fireEvent.click(building("DNS"));

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("article")).toBeNull();
    expect(building("DNS")).toHaveFocus();
  });
});

describe("building links", () => {
  beforeEach(() => setWidth(1440));

  it("maps buildings to paths and back", () => {
    expect(pathFor("dns")).toBe("/b/dns/");
    expect(pathFor(null)).toBe("/");
    expect(idFromPath("/b/dns/")).toBe("dns");
    expect(idFromPath("/b/dns")).toBe("dns");
    expect(idFromPath("/")).toBeNull();
    expect(idFromPath("/b/")).toBeNull();
  });

  it("gives an opened building its own address and title", () => {
    render(<CityShell />);

    fireEvent.click(building("DNS"));

    expect(window.location.pathname).toBe("/b/dns/");
    expect(document.title).toBe("DNS · DevOps City");
  });

  it("returns to the city's address on close", () => {
    render(<CityShell />);
    fireEvent.click(building("DNS"));

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(window.location.pathname).toBe("/");
    expect(document.title).toBe("DevOps City");
  });

  it("follows Back and Forward without a reload", () => {
    render(<CityShell />);
    fireEvent.click(building("DNS"));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    act(() => {
      window.history.replaceState(null, "", "/b/dns/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.getByRole("article", { name: "DNS" })).toBeInTheDocument();

    act(() => {
      window.history.replaceState(null, "", "/b/not-a-building/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("keeps the address when the building is already open there", () => {
    window.history.replaceState(null, "", "/b/redis/");
    const push = vi.spyOn(window.history, "pushState");
    render(<CityShell initialSelectedId="redis" />);

    fireEvent.click(building("Redis"));

    expect(push).not.toHaveBeenCalled();
    push.mockRestore();
  });
});

describe("all buildings", () => {
  it("opens beside the map on a wide screen and flies to a choice", () => {
    setWidth(1440);
    render(<CityShell />);
    const toggle = screen.getByRole("button", { name: "All buildings" });

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const directory = screen.getByRole("complementary", {
      name: "All buildings",
    });

    fireEvent.click(within(directory).getByRole("link", { name: /^Kafka/ }));

    expect(screen.getByRole("article", { name: "Kafka" })).toBeInTheDocument();
    expect(directory).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("opens as a sheet on a phone and makes way for the building", () => {
    setWidth(320);
    render(<CityShell />);

    fireEvent.click(screen.getByRole("button", { name: "All buildings" }));
    const sheet = screen.getByRole("dialog", { name: "All buildings" });
    expect(within(sheet).getByRole("searchbox")).toHaveFocus();

    fireEvent.click(within(sheet).getByRole("link", { name: /^Kafka/ }));

    expect(screen.queryByRole("dialog", { name: "All buildings" })).toBeNull();
    expect(screen.getByRole("article", { name: "Kafka" })).toBeInTheDocument();
  });

  it("closes the phone sheet from its button", () => {
    setWidth(320);
    render(<CityShell />);

    fireEvent.click(screen.getByRole("button", { name: "All buildings" }));
    const sheet = screen.getByRole("dialog", { name: "All buildings" });
    fireEvent.click(within(sheet).getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("the courier robot", () => {
  beforeEach(() => setWidth(1440));

  const robot = (container: HTMLElement) =>
    container.querySelector(".city-avatar");
  const at = ({ col, row }: TilePoint) => `${col},${row}`;
  const said = () =>
    document.querySelector('.sr-only[aria-live="polite"]')?.textContent;

  it("starts in the Town Square", () => {
    const { container } = render(<CityShell />);

    expect(robot(container)).toHaveAttribute("data-tile", at(SPAWN));
  });

  it("starts at the door of a building opened by its address", () => {
    const { container } = render(<CityShell initialSelectedId="redis" />);

    expect(robot(container)).toHaveAttribute(
      "data-tile",
      at(DOORS.get("redis")!),
    );
  });

  it("walks to a picked building's door while its panel is already open", () => {
    const frames: FrameRequestCallback[] = [];
    vi.mocked(window.requestAnimationFrame).mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const { container } = render(<CityShell />);

    fireEvent.click(building("DNS"));

    expect(screen.getByRole("article", { name: "DNS" })).toBeInTheDocument();
    expect(robot(container)).toHaveAttribute("data-walking", "");
    expect(said()).toBe("Walking to DNS");

    // Every frame asked for so far runs at once: the cars' and the robot's.
    const run = (now: number) =>
      act(() => {
        frames.splice(0).forEach((frame) => frame(now));
      });
    run(1000);
    run(60_000);

    expect(robot(container)).toHaveAttribute(
      "data-tile",
      at(DOORS.get("dns")!),
    );
    expect(robot(container)).not.toHaveAttribute("data-walking");
    expect(said()).toBe("Arrived at DNS");
  });

  it("stops following the robot once the reader drags the map", () => {
    const frames: FrameRequestCallback[] = [];
    vi.mocked(window.requestAnimationFrame).mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const { container } = render(<CityShell />);
    const world = () =>
      (container.querySelector(".city-world") as SVGGElement).style.transform;
    const run = (now: number) =>
      act(() => {
        frames.splice(0).forEach((frame) => frame(now));
      });
    // A road tile a walk away from the square, where it is on the screen.
    const [x, y, zoom] = world()
      .match(/-?[\d.]+/g)!
      .map(Number);
    const point = toScreen({ col: 24.5, row: 21.5 });
    const click = { clientX: point.x * zoom + x, clientY: point.y * zoom + y };
    fireEvent.click(map(), click);
    expect(robot(container)).toHaveAttribute("data-walking", "");
    run(1000);

    // Far enough that the robot leaves the screen.
    fireEvent.pointerDown(map(), { clientX: 700, clientY: 400, button: 0 });
    fireEvent.pointerMove(map(), { clientX: 1400, clientY: 780 });
    fireEvent.pointerMove(map(), { clientX: 2800, clientY: 1400 });
    const held = world();
    run(1200);
    run(60_000);

    expect(robot(container)).not.toHaveAttribute("data-walking");
    expect(world()).toBe(held);
  });

  describe("walk mode", () => {
    const toggle = () => screen.getByRole("button", { name: "Walk mode" });

    it("hands the keys from the camera to the robot", () => {
      const { container } = render(<CityShell />);
      const east = { col: SPAWN.col + 1, row: SPAWN.row };

      fireEvent.keyDown(map(), { key: "ArrowRight" });
      expect(robot(container)).toHaveAttribute("data-tile", at(SPAWN));

      fireEvent.click(toggle());
      expect(toggle()).toHaveAttribute("aria-pressed", "true");
      expect(map()).toHaveFocus();
      expect(said()).toMatch(/Walk mode on/);

      fireEvent.keyDown(map(), { key: "ArrowRight" });
      expect(robot(container)).toHaveAttribute("data-tile", at(east));

      fireEvent.keyDown(map(), { key: "a" });
      expect(robot(container)).toHaveAttribute("data-tile", at(SPAWN));

      fireEvent.click(toggle());
      expect(toggle()).toHaveAttribute("aria-pressed", "false");
      fireEvent.keyDown(map(), { key: "ArrowRight" });
      expect(robot(container)).toHaveAttribute("data-tile", at(SPAWN));
    });

    it("brings the robot into view when it starts", () => {
      const { container } = render(<CityShell />);
      const world = () =>
        (container.querySelector(".city-world") as SVGGElement).style.transform;
      // Pan well away from the Town Square first.
      for (let i = 0; i < 12; i++) {
        fireEvent.keyDown(map(), { key: "ArrowLeft" });
      }
      const away = world();

      fireEvent.click(toggle());

      expect(world()).not.toBe(away);
    });

    it("offers the door the robot stands at, and Enter goes in", () => {
      const { container } = render(<CityShell />);
      fireEvent.click(building("DNS"));
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      const [door] = buildingsAtDoor(DOORS.get("dns")!);
      const title = conceptCards.find(({ id }) => id === door)!.title;

      expect(container.querySelector(".door-sign")).toBeNull();
      fireEvent.click(toggle());

      expect(container.querySelector(".door-sign")).toHaveTextContent(
        `Enter ${title}`,
      );

      fireEvent.keyDown(map(), { key: "Enter" });

      expect(screen.getByRole("article", { name: title })).toBeInTheDocument();
    });

    it("says where it is when a step reaches a door", () => {
      // The tile beside a door, and the step onto it.
      const [id, door] = [...DOORS.entries()].find(
        ([, tile]) =>
          isRoad({ col: tile.col - 1, row: tile.row }) &&
          buildingsAtDoor({ col: tile.col - 1, row: tile.row }).length === 0,
      )!;
      const beside = { col: door.col - 1, row: door.row };
      const { container } = render(<CityShell />);
      fireEvent.click(building(conceptCards.find((c) => c.id === id)!.title));
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      fireEvent.click(toggle());

      fireEvent.keyDown(map(), { key: "ArrowLeft" });
      expect(robot(container)).toHaveAttribute("data-tile", at(beside));
      fireEvent.keyDown(map(), { key: "ArrowRight" });

      expect(said()).toBe(
        `At ${buildingById(buildingsAtDoor(door)[0])!.concept.title}. Press Enter to go in.`,
      );
    });
  });
});
