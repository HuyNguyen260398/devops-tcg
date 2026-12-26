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
    onToggleExpanded: vi.fn(),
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
  it("shows every part of the concept once expanded", () => {
    renderDns({ expanded: true });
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

  it("opens as a peek: the definition and keywords, nothing more", () => {
    renderDns();
    const panel = screen.getByRole("article", { name: "DNS" });

    expect(within(panel).getByText(card("dns").definition)).toBeInTheDocument();
    expect(
      within(panel).getByRole("region", { name: "Keywords" }),
    ).toBeInTheDocument();
    expect(within(panel).queryByRole("figure")).not.toBeInTheDocument();
    expect(
      within(panel).queryByRole("region", { name: "Components" }),
    ).not.toBeInTheDocument();
    expect(
      within(panel).queryByRole("region", { name: "How it works" }),
    ).not.toBeInTheDocument();
  });

  it("offers to read more, and says what it would open", () => {
    const { onToggleExpanded } = renderDns();
    const more = screen.getByRole("button", { name: "Read more" });

    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(more).toHaveAttribute("aria-controls");

    fireEvent.click(more);
    expect(onToggleExpanded).toHaveBeenCalledTimes(1);
  });

  it("offers to show less once expanded", () => {
    const { onToggleExpanded } = renderDns({ expanded: true });
    const less = screen.getByRole("button", { name: "Show less" });

    expect(less).toHaveAttribute("aria-expanded", "true");
    const controlled = document.getElementById(
      less.getAttribute("aria-controls") ?? "",
    );
    expect(controlled).not.toBeNull();
    expect(
      within(controlled as HTMLElement).getByRole("region", {
        name: "Components",
      }),
    ).toBeInTheDocument();

    fireEvent.click(less);
    expect(onToggleExpanded).toHaveBeenCalledTimes(1);
  });

  it("keeps Read more out of the part that scrolls", () => {
    renderDns();

    expect(
      screen
        .getByRole("button", { name: "Read more" })
        .closest(".building-panel-body"),
    ).toBeNull();
  });

  it("lets the keyboard reach the part that scrolls", () => {
    renderDns();

    expect(screen.getByRole("group", { name: "About DNS" })).toHaveAttribute(
      "tabindex",
      "0",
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

  it("offers no tour when the building is alone in its district", () => {
    renderDns({ previous: card("dns"), next: card("dns") });

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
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

  it("shows the concept's sketch once expanded", () => {
    renderDns({ expanded: true });
    const sketch = card("dns").image.sketch;
    const image = screen.getByRole("img", { name: sketch.alt });

    expect(image).toHaveAttribute("src", sketch.src);
  });

  it("drops the sketch's frame when the drawing fails to load", () => {
    renderDns({ expanded: true });
    const sketch = card("dns").image.sketch;

    fireEvent.error(screen.getByRole("img", { name: sketch.alt }));

    expect(screen.queryByRole("figure")).not.toBeInTheDocument();
    expect(screen.getByText(card("dns").definition)).toBeInTheDocument();
  });
});
