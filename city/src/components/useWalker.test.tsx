import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SPAWN } from "@/data/roads";
import { toScreen, type TilePoint } from "@/lib/iso";
import { ROADS, isRoad, roadNetwork, type RoadNetwork } from "@/lib/roads";
import { FACINGS, STEP, type Facing } from "@/lib/walk";
import { useWalker, type Walker } from "./useWalker";

let walker: Walker;

function Robot(props: {
  start: TilePoint;
  reducedMotion?: boolean;
  roads?: RoadNetwork;
  onArrive?: (tile: TilePoint) => void;
}) {
  walker = useWalker({ reducedMotion: false, ...props });
  return (
    <svg>
      <g
        ref={walker.ref}
        data-testid="robot"
        data-tile={`${walker.tile.col},${walker.tile.row}`}
        data-facing={walker.facing}
        data-walking={walker.walking ? "" : undefined}
      />
    </svg>
  );
}

const translate = (tile: TilePoint) => {
  const { x, y } = toScreen(tile);
  return `translate(${x} ${y})`;
};

const east = { col: SPAWN.col + 2, row: SPAWN.row };

describe("useWalker", () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
    });
  });
  afterEach(() => vi.useRealTimers());

  it("stands on its start tile", () => {
    const { getByTestId } = render(<Robot start={SPAWN} />);

    expect(getByTestId("robot").getAttribute("transform")).toBe(
      translate(SPAWN),
    );
    expect(walker.stance()).toEqual({
      at: SPAWN,
      facing: "sw",
      walking: false,
    });
    expect(getByTestId("robot").dataset.tile).toBe(`${SPAWN.col},${SPAWN.row}`);
  });

  it("walks a road route frame by frame and says when it arrives", () => {
    const onArrive = vi.fn();
    const { getByTestId } = render(<Robot start={SPAWN} onArrive={onArrive} />);
    const robot = getByTestId("robot");

    act(() => {
      expect(walker.walkTo(east)).toBe(true);
    });
    expect(robot.dataset.walking).toBe("");

    act(() => vi.advanceTimersByTime(260));
    expect(robot.getAttribute("transform")).not.toBe(translate(SPAWN));
    expect(robot.dataset.facing).toBe("se");
    expect(onArrive).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(400));
    expect(robot.getAttribute("transform")).toBe(translate(east));
    expect(robot.dataset.tile).toBe(`${east.col},${east.row}`);
    expect(robot.dataset.walking).toBeUndefined();
    expect(onArrive).toHaveBeenCalledWith(east);
  });

  it("replans from where it is when given a new destination", () => {
    const { getByTestId } = render(<Robot start={SPAWN} />);
    const back = { col: SPAWN.col, row: SPAWN.row + 1 };

    act(() => {
      walker.walkTo(east);
    });
    act(() => vi.advanceTimersByTime(100));
    act(() => {
      walker.walkTo(back);
    });
    act(() => vi.advanceTimersByTime(2000));

    expect(getByTestId("robot").getAttribute("transform")).toBe(
      translate(back),
    );
  });

  it("arrives at once under reduced motion", () => {
    const onArrive = vi.fn();
    const { getByTestId } = render(
      <Robot start={SPAWN} reducedMotion onArrive={onArrive} />,
    );

    act(() => {
      walker.walkTo(east);
    });

    expect(getByTestId("robot").getAttribute("transform")).toBe(
      translate(east),
    );
    expect(getByTestId("robot").dataset.facing).toBe("se");
    expect(onArrive).toHaveBeenCalledWith(east);
  });

  it("refuses a tile no road reaches", () => {
    render(<Robot start={SPAWN} />);
    const plot = { col: -5, row: -5 };

    expect(isRoad(plot)).toBe(false);
    expect(walker.walkTo(plot)).toBe(false);
  });

  it("steps one tile along the road", () => {
    const { getByTestId } = render(<Robot start={SPAWN} reducedMotion />);

    act(() => {
      expect(walker.step("sw")).toBe(true);
    });

    expect(getByTestId("robot").dataset.tile).toBe(
      `${SPAWN.col},${SPAWN.row + 1}`,
    );
  });

  it("only turns when the road does not go that way", () => {
    // A road tile with something other than road on one side.
    let edge: { tile: TilePoint; facing: Facing } | undefined;
    for (const tile of ROADS.values()) {
      const facing = FACINGS.find(
        (f) =>
          !isRoad({ col: tile.col + STEP[f].col, row: tile.row + STEP[f].row }),
      );
      if (facing && facing !== "sw") {
        edge = { tile, facing };
        break;
      }
    }
    if (!edge) throw new Error("no road edge found");
    const start = { col: edge.tile.col, row: edge.tile.row };
    const { getByTestId } = render(<Robot start={start} />);

    act(() => {
      expect(walker.step(edge.facing)).toBe(false);
    });

    expect(getByTestId("robot").dataset.tile).toBe(`${start.col},${start.row}`);
    expect(getByTestId("robot").dataset.facing).toBe(edge.facing);
  });

  it("can be put down on another tile, which ends its walk", () => {
    const onArrive = vi.fn();
    const { getByTestId } = render(<Robot start={SPAWN} onArrive={onArrive} />);
    act(() => void walker.walkTo(east));
    act(() => vi.advanceTimersByTime(100));
    const far = { col: 106, row: 15 };
    act(() => walker.moveTo(far));

    const robot = getByTestId("robot");
    expect(robot.getAttribute("transform")).toBe(translate(far));
    expect(robot.dataset.tile).toBe("106,15");
    expect(robot.dataset.walking).toBeUndefined();
    act(() => vi.advanceTimersByTime(5000));
    expect(robot.getAttribute("transform")).toBe(translate(far));
    expect(onArrive).not.toHaveBeenCalled();
  });

  it("walks the roads it was last given", () => {
    const lane = { col: 200, row: 0, cols: 6, rows: 1 };
    const elsewhere = roadNetwork(
      {
        ground: lane,
        avenues: [lane],
        square: { ...lane, cols: 0 },
        plaza: [],
        colBands: [],
        rowBands: [],
      },
      [],
    );
    const { rerender } = render(<Robot start={SPAWN} reducedMotion />);
    rerender(<Robot start={SPAWN} reducedMotion roads={elsewhere} />);
    act(() => walker.moveTo({ col: 200, row: 0 }));
    let went = false;
    act(() => {
      went = walker.walkTo({ col: 205, row: 0 });
    });
    expect(went).toBe(true);
    expect(walker.tile).toEqual({ col: 205, row: 0 });
    act(() => {
      went = walker.step("ne");
    });
    expect(went).toBe(false);
  });
});
