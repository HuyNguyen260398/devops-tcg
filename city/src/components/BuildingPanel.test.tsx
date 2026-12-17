import { conceptCards } from "@devops/concepts";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { districtById } from "@/data/districts";
import { placementFor } from "@/data/placements";
import { BuildingPanel } from "./BuildingPanel";

const card = (id: string) => {
  const found = conceptCards.find((candidate) => candidate.id === id);
  if (!found) throw new Error(id);
  return found;
};

const renderDns = (
  overrides: Partial<Parameters<typeof BuildingPanel>[0]> = {},
) => {
  const handlers = {
    onClose: vi.fn(),
    onPrevious: vi.fn(),
    onNext: vi.fn(),
  };
  const placement = placementFor("dns");
  if (!placement) throw new Error("dns not placed");

  render(
    <BuildingPanel
      concept={card("dns")}
      placement={placement}
      district={districtById("relay")}
      previous={card("grpc")}
      next={card("proxy")}
      {...handlers}
      {...overrides}
    />,
  );
  return handlers;
};

describe("building panel", () => {
  it("shows every part of the concept", () => {
    renderDns();
    const dns = card("dns");
    const panel = screen.getByRole("article", { name: "DNS" });

    expect(within(panel).getByText("Relay Bazaar")).toBeInTheDocument();
    expect(
      within(panel).getByText("Scribe's directory house"),
    ).toBeInTheDocument();
    expect(within(panel).getByText(dns.definition)).toBeInTheDocument();

    const keywords = within(
      within(panel).getByRole("region", { name: "Keywords" }),
    ).getAllByRole("listitem");
    expect(keywords.map((item) => item.textContent)).toEqual([...dns.keywords]);

    const components = within(panel).getByRole("region", {
      name: "Components",
    });
    for (const component of dns.components) {
      expect(within(components).getByText(component.name)).toBeInTheDocument();
    }

    const flow = within(panel).getByRole("region", { name: "How it works" });
    expect(within(flow).getAllByRole("listitem")).toHaveLength(
      dns.howItWorks.length,
    );
  });

  it("closes from its button", () => {
    const { onClose } = renderDns();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("names its neighbours in the district and walks to them", () => {
    const { onPrevious, onNext } = renderDns();
    const tour = screen.getByRole("navigation", {
      name: "More in Relay Bazaar",
    });

    fireEvent.click(within(tour).getByRole("button", { name: "← gRPC" }));
    fireEvent.click(within(tour).getByRole("button", { name: "Proxy →" }));

    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("takes focus on its heading when asked", () => {
    renderDns({ focusOnOpen: true });

    expect(
      screen.getByRole("heading", { level: 2, name: "DNS" }),
    ).toHaveFocus();
  });

  it("leaves focus alone otherwise", () => {
    renderDns();

    expect(
      screen.getByRole("heading", { level: 2, name: "DNS" }),
    ).not.toHaveFocus();
  });

  it("opens with the concept's sketch", () => {
    renderDns();
    const sketch = card("dns").image.sketch;
    const image = screen.getByRole("img", { name: sketch.alt });

    expect(image).toHaveAttribute("src", sketch.src);
  });

  it("drops the sketch's frame when the drawing fails to load", () => {
    renderDns();
    const sketch = card("dns").image.sketch;

    fireEvent.error(screen.getByRole("img", { name: sketch.alt }));

    expect(screen.queryByRole("figure")).not.toBeInTheDocument();
    expect(screen.getByText(card("dns").definition)).toBeInTheDocument();
  });
});
