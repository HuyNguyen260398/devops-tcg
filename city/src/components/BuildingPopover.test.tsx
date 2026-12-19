import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { POPOVER_GAP } from "@/lib/popover";
import { BuildingPopover } from "./BuildingPopover";

const map = { width: 1440, height: 840 };

const renderPopover = (
  overrides: Partial<Parameters<typeof BuildingPopover>[0]> = {},
) => {
  const onMeasure = vi.fn();
  const { container } = render(
    <BuildingPopover
      anchor={{ x: 720, y: 600 }}
      ground={{ x: 720, y: 700 }}
      map={map}
      wide
      flying={false}
      contentKey="dns"
      natural={300}
      onMeasure={onMeasure}
      {...overrides}
    >
      <article aria-label="DNS">
        <p>Body</p>
      </article>
    </BuildingPopover>,
  );
  const popover = container.querySelector<HTMLElement>(".building-popover");
  if (!popover) throw new Error("no popover");
  return { popover, onMeasure };
};

describe("building popover", () => {
  it("hangs above its anchor, centred, with the tail on it", () => {
    const { popover } = renderPopover();

    expect(popover).toHaveAttribute("data-side", "above");
    expect(popover.style.width).toBe("380px");
    expect(popover.style.transform).toBe(
      `translate(${720 - 190}px, ${600 - POPOVER_GAP - 300}px)`,
    );
    expect(screen.getByTestId("popover-tail").style.left).toBe("190px");
    expect(screen.getByRole("article", { name: "DNS" })).toBeInTheDocument();
  });

  it("fills a phone's width less its margins", () => {
    const { popover } = renderPopover({
      map: { width: 390, height: 780 },
      anchor: { x: 195, y: 600 },
      ground: { x: 195, y: 700 },
      wide: false,
    });

    expect(popover.style.width).toBe("370px");
  });

  it("drops the tail when the building is out of view", () => {
    renderPopover({ anchor: { x: -300, y: 600 }, ground: { x: -300, y: 700 } });

    expect(screen.queryByTestId("popover-tail")).not.toBeInTheDocument();
  });

  it("glides with the camera", () => {
    const { popover } = renderPopover({ flying: true });

    expect(popover).toHaveAttribute("data-flying");
  });

  it("reports its content's height", () => {
    const { onMeasure } = renderPopover();

    expect(onMeasure).toHaveBeenCalledWith(expect.any(Number));
  });
});
