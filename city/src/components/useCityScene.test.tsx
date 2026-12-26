import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CityScene } from "@/scene/CityScene";
import { useCityScene } from "./useCityScene";

const createScene = vi.hoisted(() => vi.fn());
const loadModel = vi.hoisted(() => vi.fn());
vi.mock("@/scene/CityScene", () => ({ createScene }));
vi.mock("@/scene/loadModel", () => ({ loadModel }));

let lost: () => void = () => {};
const scene = {
  dispose: vi.fn(),
  onLost: vi.fn((callback: () => void) => {
    lost = callback;
  }),
} as unknown as CityScene;

let canvas: HTMLCanvasElement;
let idle: (() => void)[] = [];
let webgl: unknown;
const runIdle = () => act(async () => idle.splice(0).forEach((run) => run()));

beforeEach(() => {
  canvas = document.createElement("canvas");
  idle = [];
  webgl = { getExtension: () => null };
  createScene.mockReset().mockResolvedValue(scene);
  loadModel.mockReset().mockResolvedValue({});
  vi.mocked(scene.dispose).mockClear();
  vi.stubGlobal("requestIdleCallback", (run: () => void) => idle.push(run));
  vi.stubGlobal("cancelIdleCallback", (id: number) => {
    idle[id - 1] = () => {};
  });
  vi.stubGlobal("DecompressionStream", class {});
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => webgl as never,
  );
});
afterEach(() => {
  // Before the stubs go: unmounting cancels the wait for a quiet moment.
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete (navigator as { connection?: unknown }).connection;
});

const use = (options: Partial<Parameters<typeof useCityScene>[0]> = {}) =>
  renderHook((props) => useCityScene(props), {
    initialProps: { enabled: true, canvas, mapShown: true, ...options },
  });

describe("loading the 3D city", () => {
  it("fetches once the map is up, and builds in a quiet moment, once", async () => {
    const { result, rerender } = use({ mapShown: false });
    expect(result.current.status).toBe("off");
    expect(idle).toHaveLength(0);

    rerender({ enabled: true, canvas, mapShown: true });
    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(loadModel).toHaveBeenCalledTimes(1));
    expect(createScene).not.toHaveBeenCalled();

    await runIdle();
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.scene).toBe(scene);
    expect(createScene).toHaveBeenCalledTimes(1);

    rerender({ enabled: true, canvas, mapShown: true });
    await runIdle();
    expect(createScene).toHaveBeenCalledTimes(1);
  });

  it("waits a moment in browsers that cannot say when they are idle", async () => {
    vi.stubGlobal("requestIdleCallback", undefined);
    vi.useFakeTimers();
    const { result } = use();
    expect(createScene).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    vi.useRealTimers();
    await waitFor(() => expect(result.current.status).toBe("ready"));
  });

  it.each([
    ["it is not wanted", () => ({ enabled: false })],
    [
      "the reader is saving data",
      () => {
        Object.assign(navigator, { connection: { saveData: true } });
        return {};
      },
    ],
    [
      "the browser cannot unzip",
      () => {
        vi.stubGlobal("DecompressionStream", undefined);
        return {};
      },
    ],
    [
      "there is no WebGL 2",
      () => {
        webgl = null;
        return {};
      },
    ],
  ])("fetches nothing when %s", async (_, arrange) => {
    const { result } = use(arrange());
    await runIdle();
    expect(result.current).toEqual({ status: "off", scene: null });
    expect(loadModel).not.toHaveBeenCalled();
    expect(createScene).not.toHaveBeenCalled();
  });

  it.each([
    ["the model is missing", loadModel],
    ["the scene cannot start", createScene],
  ])("keeps the drawn map when %s, and says so once", async (_, failing) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    failing.mockRejectedValue(new Error("no"));
    const { result } = use();
    await runIdle();
    await waitFor(() => expect(result.current.status).toBe("off"));
    expect(warn).toHaveBeenCalledTimes(1);
    expect(result.current.scene).toBeNull();
  });

  it("goes back to the drawn map when the graphics chip is taken away", async () => {
    const { result } = use();
    await runIdle();
    await waitFor(() => expect(result.current.status).toBe("ready"));
    act(() => lost());
    expect(result.current).toEqual({ status: "off", scene: null });
    expect(scene.dispose).toHaveBeenCalledTimes(1);
  });

  it("throws away a scene that finishes after the map has gone", async () => {
    let finish: (made: CityScene) => void = () => {};
    createScene.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const { unmount } = use();
    await runIdle();
    await waitFor(() => expect(createScene).toHaveBeenCalled());
    unmount();
    await act(async () => finish(scene));
    expect(scene.dispose).toHaveBeenCalledTimes(1);
  });
});
