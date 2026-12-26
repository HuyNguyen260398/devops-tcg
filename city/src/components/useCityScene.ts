"use client";

import { useEffect, useState } from "react";
import type { CityScene } from "@/scene/CityScene";

// off: the SVG map is all there is, for now or for good.
// loading: the 3D city is on its way, and the SVG map does everything.
// ready: the 3D city has drawn its first picture.
export type SceneStatus = "off" | "loading" | "ready";

export interface SceneState {
  readonly status: SceneStatus;
  readonly scene: CityScene | null;
}

export interface CitySceneOptions {
  readonly enabled: boolean;
  readonly canvas: HTMLCanvasElement | null;
  // Whether the SVG map is on screen, which always comes first.
  readonly mapShown: boolean;
}

const OFF: SceneState = { status: "off", scene: null };
const LOADING: SceneState = { status: "loading", scene: null };

// Safari cannot say when it is idle, so it gets a short rest instead.
const REST = 200;
const whenIdle = (run: () => void): (() => void) => {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(run, { timeout: 2000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, REST);
  return () => clearTimeout(id);
};

const savesData = () =>
  (navigator as { connection?: { saveData?: boolean } }).connection
    ?.saveData === true;

// Asked on a canvas of its own, so the real one stays untouched. A browser
// that would draw WebGL without a graphics chip says no here: it is better
// off with the SVG.
const canDraw = (): boolean => {
  const context = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
};

// Everything the 3D city is made from.
const fetchParts = () =>
  Promise.all([
    import("@/scene/CityScene"),
    import("@/scene/loadModel").then(({ loadModel }) => loadModel()),
  ]);

// Asks for the 3D city as soon as the map is on screen, and builds it once the
// browser has nothing better to do. Whatever goes wrong, the reader keeps the SVG map.
export function useCityScene({
  enabled,
  canvas,
  mapShown,
}: CitySceneOptions): SceneState {
  const [state, setState] = useState<SceneState>(OFF);
  const wanted = enabled && mapShown && canvas !== null;

  useEffect(() => {
    if (!wanted || !canvas) return;
    if (savesData() || typeof DecompressionStream === "undefined") return;

    let live = true;
    let made: CityScene | null = null;
    const stop = () => {
      live = false;
      made?.dispose();
      made = null;
      setState(OFF);
    };

    const build = async (parts: ReturnType<typeof fetchParts>) => {
      try {
        const [{ createScene }, model] = await parts;
        if (!live) return;
        const scene = await createScene(canvas, model);
        if (!live) {
          scene.dispose();
          return;
        }
        made = scene;
        scene.onLost(stop);
        setState({ status: "ready", scene });
      } catch (error) {
        if (!live) return;
        console.warn("DevOps City stays flat:", error);
        stop();
      }
    };

    if (!canDraw()) return;
    setState(LOADING);
    const parts = fetchParts();
    // build() answers for a failure; this one may come before it runs.
    parts.catch(() => {});
    const cancel = whenIdle(() => void build(parts));
    return () => {
      cancel();
      stop();
    };
  }, [wanted, canvas]);

  return state;
}
