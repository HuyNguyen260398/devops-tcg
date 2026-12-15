import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CityShell } from "./CityShell";

const map = () => screen.getByRole("application", { name: "DevOps City map" });
const building = (name: string) => within(map()).getByRole("button", { name });

const setWidth = (width: number) => {
  Object.assign(window, { innerWidth: width, innerHeight: 800 });
};

beforeEach(() => {
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    callback(0);
    return 0;
  });
});

describe("city shell on a wide screen", () => {
  beforeEach(() => setWidth(1440));

  it("opens a building's panel beside the map", () => {
    render(<CityShell />);

    fireEvent.click(building("DNS"));

    const panel = screen.getByRole("article", { name: "DNS" });
    expect(panel.closest("aside")).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(building("DNS")).toHaveAttribute("aria-pressed", "true");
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

  it("opens a building in a bottom sheet", () => {
    render(<CityShell />);

    fireEvent.click(building("DNS"));

    const sheet = screen.getByRole("dialog", { name: "DNS" });
    expect(
      within(sheet).getByRole("article", { name: "DNS" }),
    ).toBeInTheDocument();
  });

  it("closes the sheet on Escape", () => {
    render(<CityShell />);
    act(() => building("DNS").focus());
    fireEvent.click(building("DNS"));

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(building("DNS")).toHaveFocus();
  });
});
