import { conceptCards } from "@devops/concepts";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { districts } from "@/data/districts";
import { BUILDING_ART } from "@/art/registry";
import { LABEL_ZOOM } from "@/lib/camera";
import { WORLD_BOUNDS, worldBuildings } from "@/lib/world";
import { CityMap } from "./CityMap";
import { useCamera, type CameraControls } from "./useCamera";

let controls: CameraControls;

function Harness({
  selectedId = null,
  onSelect = () => {},
}: {
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  controls = useCamera(WORLD_BOUNDS);
  return (
    <CityMap controls={controls} selectedId={selectedId} onSelect={onSelect} />
  );
}

const map = () => screen.getByRole("application", { name: "DevOps City map" });
const building = (name: string) => within(map()).getByRole("button", { name });

beforeEach(() => {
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

  it("names every district", () => {
    const { container } = render(<Harness />);
    const names = [...container.querySelectorAll(".district-name")].map(
      (name) => name.textContent,
    );

    expect(names).toEqual(districts.map((district) => district.title));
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

  it("stays inside the SVG budget", () => {
    const { container } = render(<Harness selectedId="dns" />);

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
