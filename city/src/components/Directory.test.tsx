import { conceptCards } from "@devops/concepts";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Directory } from "./Directory";

const nav = () =>
  screen.getByRole("navigation", { name: "Buildings by district" });

describe("directory", () => {
  it("lists every building under its district", () => {
    render(<Directory selectedId={null} onChoose={() => {}} />);

    expect(within(nav()).getAllByRole("heading", { level: 2 })).toHaveLength(
      13,
    );
    expect(within(nav()).getAllByRole("link")).toHaveLength(
      conceptCards.length,
    );
    expect(screen.getByText("89 buildings")).toBeInTheDocument();
  });

  it("links each building to its own address", () => {
    render(<Directory selectedId={null} onChoose={() => {}} />);

    expect(within(nav()).getByRole("link", { name: /^DNS/ })).toHaveAttribute(
      "href",
      "/b/dns/",
    );
  });

  it("narrows as the reader types and says how many are left", () => {
    render(<Directory selectedId={null} onChoose={() => {}} />);
    const field = screen.getByRole("searchbox", { name: "Find a building" });

    fireEvent.change(field, { target: { value: "gateway" } });

    const links = within(nav()).getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
    expect(links.length).toBeLessThan(conceptCards.length);
    const count = screen.getByText(/of 89 buildings/);
    expect(count).toHaveAttribute("aria-live", "polite");
    expect(count).toHaveTextContent(`${links.length} of 89 buildings`);
  });

  it("says so when nothing matches", () => {
    render(<Directory selectedId={null} onChoose={() => {}} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "zzzz" },
    });

    expect(within(nav()).queryAllByRole("link")).toHaveLength(0);
    expect(screen.getByText("Nothing matches “zzzz”.")).toBeInTheDocument();
  });

  it("opens a building in place on a plain click", () => {
    const onChoose = vi.fn();
    render(<Directory selectedId={null} onChoose={onChoose} />);

    const link = within(nav()).getByRole("link", { name: /^Kafka/ });
    const clicked = fireEvent.click(link);

    expect(onChoose).toHaveBeenCalledWith("kafka");
    expect(clicked).toBe(false);
  });

  it("leaves a modified click to the browser", () => {
    const onChoose = vi.fn();
    render(<Directory selectedId={null} onChoose={onChoose} />);

    fireEvent.click(within(nav()).getByRole("link", { name: /^Kafka/ }), {
      metaKey: true,
    });

    expect(onChoose).not.toHaveBeenCalled();
  });

  it("marks the open building", () => {
    render(<Directory selectedId="redis" onChoose={() => {}} />);

    expect(
      within(nav()).getByRole("link", { name: /^Redis Corner/ }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("puts focus in the search field when asked", () => {
    render(<Directory selectedId={null} onChoose={() => {}} autoFocusSearch />);

    expect(screen.getByRole("searchbox")).toHaveFocus();
  });
});
