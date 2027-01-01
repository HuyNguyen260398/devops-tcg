import { inCloudCity } from "@/lib/traffic";
import { conceptCards } from "@devops/concepts";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { districts } from "@/data/districts";
import { BUILDING_ART } from "@/art/registry";
import { LABEL_ZOOM } from "@/lib/camera";
import { worldTile } from "@/data/placements";
import { toScreen, type TilePoint } from "@/lib/iso";
import { PROPS } from "@/lib/props";
import { WORLD_BOUNDS, walkerSlot, worldBuildings } from "@/lib/world";
import { CityMap } from "./CityMap";
import { useCamera, type CameraControls } from "./useCamera";
import type { CityScene } from "@/scene/CityScene";
import type { SceneState } from "./useCityScene";
import { VEHICLES } from "./useTraffic";

// jsdom has no WebGL, so the tests say when the 3D city is there.
let sceneState: SceneState = { status: "off", scene: null };
vi.mock("./useCityScene", () => ({ useCityScene: () => sceneState }));

let controls: CameraControls;

function Harness({
  selectedId = null,
  onSelect = () => {},
  robotAt,
  onGround,
  traffic,
}: {
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  robotAt?: TilePoint;
  onGround?: (tile: TilePoint) => void;
  traffic?: boolean;
}) {
  controls = useCamera(WORLD_BOUNDS);
  return (
    <CityMap
      controls={controls}
      selectedId={selectedId}
      onSelect={onSelect}
      onGround={onGround}
      traffic={traffic}
      walker={
        robotAt
          ? {
              ref: () => {},
              tile: robotAt,
              facing: "sw",
              walking: false,
              stance: () => ({ at: robotAt, facing: "sw", walking: false }),
            }
          : undefined
      }
    />
  );
}

const map = () => screen.getByRole("application", { name: "DevOps City map" });
const building = (name: string) => within(map()).getByRole("button", { name });

beforeEach(() => {
  sceneState = { status: "off", scene: null };
  Object.assign(window, { innerWidth: 1024, innerHeight: 768 });
});

describe("city map", () => {
  it("stands every concept as a button named after it", () => {
    render(<Harness />);
    const buttons = within(map()).getAllByRole("button");

    expect(buttons).toHaveLength(conceptCards.length);
    expect(
      buttons.map((button) => button.getAttribute("aria-label")).sort(),
    ).toEqual(conceptCards.map((card) => card.title).sort());
  });

  it("says it is on its way until the map is drawn", () => {
    expect(renderToString(<Harness />)).toContain("Drawing the city…");

    render(<Harness />);
    expect(screen.queryByText("Drawing the city…")).not.toBeInTheDocument();
  });

  it("draws buildings in painter's order", () => {
    render(<Harness />);
    const order = within(map())
      .getAllByRole("button")
      .map((button) => button.getAttribute("data-building"));

    expect(order).toEqual(worldBuildings.map(({ concept }) => concept.id));
  });

  it("opens a building on click, Enter or Space", () => {
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);

    fireEvent.click(building("DNS"));
    fireEvent.keyDown(building("Kafka"), { key: "Enter" });
    fireEvent.keyDown(building("Container"), { key: " " });
    fireEvent.keyDown(building("Container"), { key: "x" });

    expect(onSelect.mock.calls).toEqual([["dns"], ["kafka"], ["container"]]);
  });

  it("marks the open building and names it above the city", () => {
    const { container } = render(<Harness selectedId="dns" />);

    expect(building("DNS")).toHaveAttribute("aria-pressed", "true");
    expect(building("Proxy")).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelector(".selected-label")).toHaveTextContent("DNS");
  });

  it("puts no name panel over the districts", () => {
    const { container } = render(<Harness />);

    expect(container.querySelector(".district-name")).toBeNull();
    for (const district of districts) {
      expect(container).not.toHaveTextContent(district.title);
    }
  });

  it("shows every label only once the reader is close", () => {
    render(<Harness />);
    expect(map()).toHaveAttribute("data-labels", "hover");

    for (
      let i = 0;
      i < 10 && (controls.camera?.zoom ?? 0) < LABEL_ZOOM;
      i += 1
    ) {
      act(() => controls.zoomBy(1.4));
    }

    expect(map()).toHaveAttribute("data-labels", "all");
  });

  it("tells the art how close the reader is", () => {
    const { container } = render(<Harness />);
    const world = () => container.querySelector(".city-world");

    act(() => controls.zoomBy(0.1));
    expect(world()).toHaveAttribute("data-zoom-band", "far");

    for (
      let i = 0;
      i < 20 && (controls.camera?.zoom ?? 0) < LABEL_ZOOM;
      i += 1
    ) {
      act(() => controls.zoomBy(1.2));
    }
    expect(world()).toHaveAttribute("data-zoom-band", "near");
  });

  it("zooms and refits from its buttons", () => {
    render(<Harness />);
    const start = controls.camera?.zoom ?? 0;

    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(controls.camera?.zoom).toBeGreaterThan(start);

    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));
    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));
    expect(controls.camera?.zoom).toBeLessThan(start);

    fireEvent.click(
      screen.getByRole("button", { name: "Show the whole city" }),
    );
    expect(controls.camera?.zoom).toBeCloseTo(start);
  });

  it("glides only for a commanded move", () => {
    const { container } = render(<Harness />);
    const world = container.querySelector(".city-world");

    expect(world).not.toHaveAttribute("data-flying");
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(world).toHaveAttribute("data-flying");
  });

  it("leaves out the drawings past the edge of the screen, but no button", () => {
    render(<Harness />);
    const off = () => map().querySelectorAll("[data-off-screen]").length;
    const drag = (dx: number) => {
      fireEvent.pointerDown(map(), { pointerId: 1, clientX: 0, clientY: 0 });
      fireEvent.pointerMove(map(), { pointerId: 1, clientX: dx, clientY: 0 });
      fireEvent.pointerUp(map(), { pointerId: 1 });
    };
    expect(off()).toBe(0);

    drag(700);
    const some = off();
    expect(some).toBeGreaterThan(0);
    expect(some).toBeLessThan(worldBuildings.length);
    expect(within(map()).getAllByRole("button")).toHaveLength(
      worldBuildings.length,
    );

    // A glide may pass over any of them.
    act(() => controls.fitAll());
    expect(off()).toBe(0);
  });

  it("stands the robot among the buildings, at its place in the painter's order", () => {
    const big = worldBuildings.find(
      ({ placement }) => placement.footprint.rows >= 2,
    );
    if (!big) throw new Error("no deep building");
    const tile = worldTile(big.placement);
    const behind = { col: tile.col, row: tile.row - 1 };
    const inFront = {
      col: tile.col,
      row: tile.row + big.placement.footprint.rows,
    };
    const { container, rerender } = render(<Harness robotAt={behind} />);
    const world = () => [
      ...(container.querySelector(".city-world")?.children ?? []),
    ];
    const robotBefore = (id: string) => {
      const children = world();
      const robot = children.findIndex((el) => el.matches(".city-avatar"));
      const shell = children.findIndex(
        (el) => el.getAttribute("data-building") === id,
      );
      return robot < shell;
    };
    const node = container.querySelector(`[data-building="${big.concept.id}"]`);

    expect(robotBefore(big.concept.id)).toBe(true);
    // As many buildings are drawn before it as its slot says.
    expect(
      world()
        .slice(
          0,
          world().findIndex((el) => el.matches(".city-avatar")),
        )
        .filter((el) => el.hasAttribute("data-building")).length,
    ).toBe(walkerSlot(behind));

    rerender(<Harness robotAt={inFront} />);

    expect(robotBefore(big.concept.id)).toBe(false);
    // The building moved nowhere and was never remounted.
    expect(container.querySelector(`[data-building="${big.concept.id}"]`)).toBe(
      node,
    );
  });

  it("reports a click on the ground as the tile under it, but not a click on a building", () => {
    const onGround = vi.fn();
    const onSelect = vi.fn();
    render(<Harness onGround={onGround} onSelect={onSelect} />);
    const camera = controls.camera!;
    const tile = { col: 39, row: 22 };
    const point = toScreen({ col: tile.col + 0.5, row: tile.row + 0.5 });

    fireEvent.click(map(), {
      clientX: point.x * camera.zoom + camera.x,
      clientY: point.y * camera.zoom + camera.y,
    });
    expect(onGround).toHaveBeenCalledWith(tile);

    fireEvent.click(building("DNS"));
    expect(onGround).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("dns");
  });

  it("opens a building from a tap in the gaps of its plot", () => {
    const onGround = vi.fn();
    const onSelect = vi.fn();
    render(<Harness onGround={onGround} onSelect={onSelect} />);
    const { x, y, zoom } = controls.camera!;
    const { centre } = worldBuildings.find(
      ({ concept }) => concept.id === "ssh",
    )!;

    fireEvent.click(map(), {
      clientX: centre.x * zoom + x,
      clientY: centre.y * zoom + y,
    });
    expect(onSelect).toHaveBeenCalledWith("ssh");
    expect(onGround).not.toHaveBeenCalled();
  });

  it("draws the desert in few pieces, so a pan stays quick", () => {
    const { container } = render(<Harness />);
    expect(
      container.querySelectorAll(".shrub, .desert-rock").length,
    ).toBeLessThan(120);
    expect(container.querySelectorAll(".landform *").length).toBeLessThan(560);
  });

  it("draws each tree, bench and the notice board among the buildings", () => {
    const { container } = render(<Harness />);
    const world = [...(container.querySelector(".city-world")?.children ?? [])];
    const props = world.filter(
      (el) =>
        !el.hasAttribute("data-building") &&
        el.matches(".detail, .notice-board"),
    );

    expect(props).toHaveLength(PROPS.length);
    expect(container.querySelector(".town-parks .detail")).toBeNull();
    expect(container.querySelector(".town-square .notice-board")).toBeNull();
  });

  it("hides the robot from assistive technology", () => {
    const { container } = render(<Harness robotAt={{ col: 39, row: 22 }} />);

    expect(
      container.querySelector(".city-avatar")?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(
      container.querySelector(".city-avatar")?.getAttribute("data-tile"),
    ).toBe("39,22");
  });

  it("sets the city in the desert, rocks in front drawn over it", () => {
    const { container } = render(<Harness />);
    const world = container.querySelector(".city-world")!;
    const layers = [...world.children].map((el) => el.getAttribute("class"));
    expect(layers.indexOf("desert")).toBeLessThan(layers.indexOf("ground"));
    const lastBuilding = [...world.children].findLastIndex((el) =>
      el.matches("[data-building], :has([data-building])"),
    );
    expect(lastBuilding).toBeGreaterThan(0);
    expect(layers.lastIndexOf("desert")).toBeGreaterThan(lastBuilding);
  });

  it("drives the town's cars and the highway's among the buildings", () => {
    const { container } = render(<Harness />);
    const cars = [...container.querySelectorAll(".city-car")];
    // In the painter's order, so compare them sorted.
    expect(cars.map((c) => c.getAttribute("data-car")).sort()).toEqual(
      VEHICLES.filter((v) => !inCloudCity(v))
        .map((v) => v.id)
        .sort(),
    );
    expect(cars).toHaveLength(18);
    for (const lane of ["in", "out"])
      expect(
        cars.filter((c) =>
          c.getAttribute("data-car")?.startsWith(`highway-${lane}-`),
        ),
      ).toHaveLength(4);
    for (const car of cars) {
      expect(car.getAttribute("aria-hidden")).toBe("true");
      expect(car.getAttribute("transform")).toMatch(/^translate\(/);
    }
  });

  it("stays inside the SVG budget", () => {
    const { container } = render(
      <Harness selectedId="dns" robotAt={{ col: 39, row: 22 }} />,
    );

    expect(
      container.querySelectorAll(".city-map *").length,
    ).toBeLessThanOrEqual(8000);
    for (const element of container.querySelectorAll("[data-building]")) {
      const id = element.getAttribute("data-building") ?? "";
      expect(element.querySelectorAll("*").length, id).toBeLessThanOrEqual(
        BUILDING_ART[id] ? 120 : 40,
      );
    }
  });

  it("draws every roof kind", () => {
    const { container } = render(<Harness />);
    const kinds = new Set(
      worldBuildings.map(({ placement }) => placement.building),
    );

    expect(kinds.size).toBeGreaterThanOrEqual(9);
    // Drawn districts bring their own roofs; every building still in grey
    // box draws its kind's roof.
    for (const element of container.querySelectorAll("[data-building]")) {
      const id = element.getAttribute("data-building") ?? "";
      if (BUILDING_ART[id]) continue;
      expect(element.querySelectorAll(".roof").length, id).toBeGreaterThan(0);
    }
  });
});

describe("with the 3D city drawing", () => {
  const drawing =
    ".building-art, .town-roads, .town-parks, .town-square, .ground, .city-car, .city-tree, .city-world > .detail, .habitat";
  const lift = vi.fn();
  const setTime = vi.fn();
  const ready = (): SceneState => ({
    status: "ready",
    scene: {
      lift,
      setTime,
      outlines: new Map(conceptCards.map(({ id }) => [id, "M0 0h9v3h-9z"])),
    } as unknown as CityScene,
  });
  const at = { col: 39, row: 22 };

  beforeEach(() => {
    lift.mockClear();
    localStorage.clear();
  });
  afterEach(() => vi.useRealTimers());

  it("keeps what a reader can touch and drops the drawing", () => {
    const { container, rerender } = render(<Harness robotAt={at} />);
    const buttons = () => [...container.querySelectorAll("[data-building]")];
    const before = buttons();
    expect(container.querySelector(drawing)).not.toBeNull();

    sceneState = ready();
    rerender(<Harness robotAt={at} selectedId="dns" />);

    expect(container.querySelector(drawing)).toBeNull();
    expect(buttons().every((button, i) => button === before[i])).toBe(true);
    expect(container.querySelectorAll(".building-hit")).toHaveLength(
      before.length,
    );
    expect(container.querySelectorAll(".building-ring")).toHaveLength(
      before.length,
    );
    expect(container.querySelectorAll(".building-label")).toHaveLength(
      before.length,
    );
    expect(container.querySelector(".selected-label")).not.toBeNull();
    // Unseen, but the camera and the door sign still find it.
    expect(
      container.querySelector(".city-avatar .robot-shadow"),
    ).not.toBeNull();
    // The hawks are not in the model.
    expect(container.querySelectorAll(".hawk")).toHaveLength(2);

    sceneState = { status: "off", scene: null };
    rerender(<Harness robotAt={at} />);

    expect(container.querySelectorAll(".building-art")).toHaveLength(
      before.length,
    );
    expect(buttons().every((button, i) => button === before[i])).toBe(true);
    expect(container.querySelectorAll(".city-car")).toHaveLength(18);
  });

  it("keeps the drawing until the 3D has faded in", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<Harness traffic />);
    sceneState = ready();
    rerender(<Harness traffic />);

    act(() => vi.advanceTimersByTime(300));
    expect(container.querySelector(".building-art")).not.toBeNull();
    act(() => vi.advanceTimersByTime(150));
    expect(container.querySelector(".building-art")).toBeNull();
  });

  it("offers dusk and night only while the 3D can show them", () => {
    const { rerender } = render(<Harness />);
    const button = () => screen.queryByRole("button", { name: /^Time of day/ });
    expect(button()).toBeNull();

    sceneState = ready();
    rerender(<Harness traffic />);
    expect(button()).toHaveAccessibleName("Time of day: Day");
    expect(button()).toHaveClass("map-button");
    expect(setTime).toHaveBeenLastCalledWith("day", true);

    fireEvent.click(button()!);
    expect(button()).toHaveAccessibleName("Time of day: Dusk");
    expect(setTime).toHaveBeenLastCalledWith("dusk", false);
    fireEvent.click(button()!);
    expect(button()).toHaveAccessibleName("Time of day: Night");
  });

  it("changes the light at once under reduced motion", () => {
    sceneState = ready();
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /^Time of day/ }));
    expect(setTime).toHaveBeenLastCalledWith("dusk", true);
  });

  it("raises the open building and the one under the pointer", () => {
    sceneState = ready();
    const { rerender } = render(<Harness selectedId="dns" />);
    expect(lift).toHaveBeenLastCalledWith(["dns"], ["dns"]);

    fireEvent.pointerOver(building("Kafka"));
    expect(lift).toHaveBeenLastCalledWith(["kafka", "dns"], ["dns"]);
    fireEvent.pointerOver(map());
    expect(lift).toHaveBeenLastCalledWith(["dns"], ["dns"]);

    rerender(<Harness />);
    expect(lift).toHaveBeenLastCalledWith([], []);
  });
});
