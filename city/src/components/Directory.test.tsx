import { conceptCards } from "@devops/concepts";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { districts } from "@/data/districts";
import { Directory } from "./Directory";

const nav = () =>
  screen.getByRole("navigation", { name: "Buildings by district" });

describe("directory", () => {
  it("lists every building under its district", () => {
    render(<Directory selectedId={null} onChoose={() => {}} />);

    expect(within(nav()).getAllByRole("heading", { level: 2 })).toHaveLength(
      15,
    );
    expect(within(nav()).getAllByRole("link")).toHaveLength(
      conceptCards.length,
    );
    expect(screen.getByText("99 buildings")).toBeInTheDocument();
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
    const count = screen.getByText(/of 99 buildings/);
    expect(count).toHaveAttribute("aria-live", "polite");
    expect(count).toHaveTextContent(`${links.length} of 99 buildings`);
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

  it("names each district's topic", () => {
    render(<Directory selectedId={null} onChoose={() => {}} />);

    for (const { topic } of districts)
      expect(within(nav()).getByText(topic)).toBeInTheDocument();
  });

  it("opens the best match on Enter, and nothing when there is none", () => {
    const onChoose = vi.fn();
    render(<Directory selectedId={null} onChoose={onChoose} />);
    const field = screen.getByRole("searchbox");
    const search = screen.getByRole("search");

    fireEvent.submit(search);
    fireEvent.change(field, { target: { value: "zzzz" } });
    fireEvent.submit(search);
    expect(onChoose).not.toHaveBeenCalled();

    fireEvent.change(field, { target: { value: "load balancing" } });
    fireEvent.submit(search);
    expect(onChoose).toHaveBeenCalledWith("load-balancing");
    expect(onChoose).toHaveBeenCalledTimes(1);
  });
});
