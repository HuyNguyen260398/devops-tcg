import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Camera } from "@/lib/camera";
import type { CityScene } from "@/scene/CityScene";
import "./useTowns";
import { HALFWAY } from "@/towns/aws/Travel";
import { SceneCanvas, cameraIn } from "./SceneCanvas";

const fakeScene = () => ({
  follow: vi.fn(),
  setViewport: vi.fn(),
  refresh: vi.fn(),
  setMoving: vi.fn(),
  followRobot: vi.fn(),
  onLost: vi.fn(),
  dispose: vi.fn(),
});

describe("the 3D city's canvas", () => {
  it("reads the camera out of a gliding map", () => {
    expect(cameraIn("matrix(1.5, 0, 0, 1.5, -20, 33.5)", null)).toEqual({
      x: -20,
      y: 33.5,
      zoom: 1.5,
    });
    const still = { x: 1, y: 2, zoom: 1 };
    expect(cameraIn("none", still)).toBe(still);
  });

  it("follows the map, and keeps drawing while it glides", () => {
    const scene = fakeScene();
    const world = {
      current: document.createElementNS("http://www.w3.org/2000/svg", "g"),
    };
    const props = {
      canvasRef: () => {},
      scene: scene as unknown as CityScene,
      viewport: { width: 300, height: 200 },
      world,
      moving: true,
      seconds: () => 3,
    };
    const at: Camera = { x: 5, y: 6, zoom: 1 };
    const { rerender } = render(
      <SceneCanvas {...props} camera={at} flying={false} />,
    );
    expect(scene.setViewport).toHaveBeenCalledWith(props.viewport);
    expect(scene.refresh).toHaveBeenLastCalledWith(0);
    // The cars go on from where the drawn ones are.
    expect(scene.setMoving).toHaveBeenCalledWith(true, 3);
    const where = scene.follow.mock.calls[0][0] as () => Camera;
    expect(where()).toEqual(at);

    const next = { x: 50, y: 60, zoom: 2 };
    rerender(<SceneCanvas {...props} camera={next} flying />);
    expect(scene.refresh.mock.lastCall![0]).toBeGreaterThan(450);
    world.current.style.transform = "matrix(1.5, 0, 0, 1.5, 20, 30)";
    expect(where()).toEqual({ x: 20, y: 30, zoom: 1.5 });

    rerender(<SceneCanvas {...props} camera={next} flying={false} />);
    expect(where()).toEqual(next);
    expect(scene.follow).toHaveBeenCalledTimes(1);
  });

  it("keeps drawing for the whole of a journey to another city", () => {
    const scene = fakeScene();
    render(
      <SceneCanvas
        canvasRef={() => {}}
        scene={scene as unknown as CityScene}
        camera={{ x: 5, y: 6, zoom: 1 }}
        viewport={{ width: 300, height: 200 }}
        flying
        travelling
        world={{ current: null }}
        moving
        seconds={() => 0}
      />,
    );
    const css = readFileSync("src/app/globals.css", "utf8");
    const [, journey] =
      /\.city-world\[data-travelling\] \{\s*--fly: (\d+)ms/.exec(css)!;
    expect(scene.refresh.mock.lastCall![0]).toBeGreaterThan(Number(journey));
    expect(HALFWAY * 2).toBe(Number(journey));
  });

  it("is hidden from assistive technology", () => {
    const { container } = render(
      <SceneCanvas
        canvasRef={() => {}}
        scene={null}
        camera={null}
        viewport={null}
        flying={false}
        world={{ current: null }}
        moving={false}
        seconds={() => 0}
      />,
    );
    expect(container.querySelector("canvas")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
