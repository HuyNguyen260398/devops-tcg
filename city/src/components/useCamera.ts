"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  NO_INSET,
  fit,
  focus,
  focusAt,
  isClick,
  opening,
  panBy,
  zoomAt,
  type Camera,
  type Inset,
  type Viewport,
} from "@/lib/camera";
import { glideOn, recent, speedAtLift, type Sample } from "@/lib/glide";
import type { Bounds, ScreenPoint } from "@/lib/iso";

const KEY_PAN = 80;
const KEY_ZOOM = 1.25;
// Wheel deltas are pixels on a trackpad and ~100 a notch on a mouse wheel;
// an exponential keeps both smooth and symmetric in and out.
const WHEEL_RATE = 0.0015;

export interface CameraControls {
  readonly ref: (element: SVGSVGElement | null) => void;
  // null until the map has been measured once.
  readonly camera: Camera | null;
  readonly viewport: Viewport | null;
  // True while a fly-to or fit should glide rather than jump.
  readonly flying: boolean;
  // True when that glide is a journey to another city, which takes longer.
  // Like `flying`, it stays true until the next move: it does not say when the
  // journey ends.
  readonly travelling: boolean;
  readonly handlers: {
    readonly onPointerDown: (event: PointerEvent<SVGSVGElement>) => void;
    readonly onPointerMove: (event: PointerEvent<SVGSVGElement>) => void;
    readonly onPointerUp: (event: PointerEvent<SVGSVGElement>) => void;
    readonly onPointerCancel: (event: PointerEvent<SVGSVGElement>) => void;
    readonly onClickCapture: (event: MouseEvent<SVGSVGElement>) => void;
    readonly onKeyDown: (event: KeyboardEvent<SVGSVGElement>) => void;
  };
  readonly flyTo: (point: ScreenPoint, inset?: Inset) => void;
  // Glide so a world point lands on a chosen spot on screen.
  readonly flyToAt: (point: ScreenPoint, at: ScreenPoint) => void;
  readonly fitAll: () => void;
  // Glide to where another city opens, or be there at once.
  readonly travelTo: (bounds: Bounds, atOnce?: boolean) => void;
  readonly zoomBy: (factor: number) => void;
}

const measure = (element: Element): Viewport => {
  const { width, height } = element.getBoundingClientRect();

  // jsdom lays nothing out; fall back to the window so tests get a viewport.
  return width > 0 && height > 0
    ? { width, height }
    : { width: window.innerWidth, height: window.innerHeight };
};

export function useCamera(
  // The city it opens on, and shows whole.
  bounds: Bounds,
  // The reader has taken hold of the map and is moving it by hand.
  onGrab?: () => void,
  // As far as it may be panned and zoomed out.
  reach: Bounds = bounds,
): CameraControls {
  const [element, setElement] = useState<SVGSVGElement | null>(null);
  const [viewport, setViewport] = useState<Viewport | null>(null);
  const [camera, setCamera] = useState<Camera | null>(null);
  const [flight, setFlight] = useState<"none" | "near" | "far">("none");

  const viewportRef = useRef<Viewport | null>(null);
  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;
  const reachRef = useRef(reach);
  reachRef.current = reach;

  const pointers = useRef(new Map<number, ScreenPoint>());
  const downAt = useRef<ScreenPoint | null>(null);
  const dragged = useRef(false);
  const grabbed = useRef(onGrab);
  grabbed.current = onGrab;
  // Where the one finger on the map has just been, for the flick it may end in.
  const trail = useRef<Sample[]>([]);
  // Ends the glide after a flick, and says whether there was one.
  const stopGlide = useRef<() => boolean>(() => false);

  // Measure on mount and on every resize; the first measurement
  // opens the city.
  useEffect(() => {
    if (!element) return;

    const update = () => {
      const next = measure(element);
      viewportRef.current = next;
      setViewport(next);
      setCamera((current) => current ?? opening(boundsRef.current, next));
    };

    update();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  const local = useCallback(
    (clientX: number, clientY: number): ScreenPoint => {
      const rect = element?.getBoundingClientRect();
      return { x: clientX - (rect?.left ?? 0), y: clientY - (rect?.top ?? 0) };
    },
    [element],
  );

  const update = useCallback(
    (change: (camera: Camera, viewport: Viewport) => Camera) => {
      setCamera((current) => {
        const view = viewportRef.current;
        return current && view ? change(current, view) : current;
      });
    },
    [],
  );

  // The map goes on in the flick's direction and slows to a stop.
  const glide = useCallback(
    (from: ScreenPoint) => {
      let speed: ScreenPoint | null = from;
      let last = performance.now();
      let frame = 0;
      const tick = (now: number) => {
        if (!speed) return;
        const step = glideOn(speed, Math.max(0, now - last));
        last = Math.max(last, now);
        speed = step.speed;
        update((current, view) =>
          panBy(current, step.by.x, step.by.y, reachRef.current, view),
        );
        if (speed) frame = requestAnimationFrame(tick);
      };
      stopGlide.current = () => {
        const was = speed !== null;
        speed = null;
        cancelAnimationFrame(frame);
        return was;
      };
      frame = requestAnimationFrame(tick);
    },
    [update],
  );
  useEffect(() => () => void stopGlide.current(), []);

  // Every move the reader or the city makes on purpose ends a glide first.
  const fly = useCallback(
    (
      change: (camera: Camera, viewport: Viewport) => Camera,
      flight: "none" | "near" | "far" = "near",
    ) => {
      stopGlide.current();
      setFlight(flight);
      update(change);
    },
    [update],
  );

  // React's onWheel is passive, so the page would scroll as the map zooms.
  useEffect(() => {
    if (!element) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      stopGlide.current();
      setFlight("none");
      const anchor = local(event.clientX, event.clientY);
      update((current, view) =>
        zoomAt(
          current,
          Math.exp(-event.deltaY * WHEEL_RATE),
          anchor,
          reachRef.current,
          view,
        ),
      );
    };

    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [element, local, update]);

  const onPointerDown = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      const point = local(event.clientX, event.clientY);
      pointers.current.set(event.pointerId, point);
      const caught = stopGlide.current();

      if (pointers.current.size === 1) {
        downAt.current = point;
        // A touch that catches the gliding map is not a tap on a building.
        dragged.current = caught;
        trail.current = [{ ...point, t: performance.now() }];
      }
      setFlight("none");
    },
    [local],
  );

  const onPointerMove = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      const previous = pointers.current.get(event.pointerId);
      if (!previous) return;

      const point = local(event.clientX, event.clientY);
      pointers.current.set(event.pointerId, point);

      if (pointers.current.size === 1) {
        // The first move past the click slop pans from where the pointer went
        // down, so the map stays under the finger from the very start.
        let from = previous;
        if (!dragged.current && downAt.current) {
          dragged.current = !isClick(downAt.current, point);
          from = downAt.current;
        }
        const now = performance.now();
        trail.current = [...recent(trail.current, now), { ...point, t: now }];
        if (dragged.current) {
          grabbed.current?.();
          update((current, view) =>
            panBy(
              current,
              point.x - from.x,
              point.y - from.y,
              reachRef.current,
              view,
            ),
          );
        }
        return;
      }

      // Two fingers: zoom by the change in their spread about the midpoint,
      // and pan by the midpoint's travel.
      const other = [...pointers.current.entries()].find(
        ([id]) => id !== event.pointerId,
      )?.[1];
      if (!other) return;

      dragged.current = true;
      grabbed.current?.();
      // What is left of a pinch is not a flick.
      trail.current = [];
      const before = midpoint(previous, other);
      const after = midpoint(point, other);
      const spreadBefore = distance(previous, other);
      const spreadAfter = distance(point, other);
      const factor = spreadBefore > 0 ? spreadAfter / spreadBefore : 1;

      update((current, view) =>
        panBy(
          zoomAt(current, factor, before, reachRef.current, view),
          after.x - before.x,
          after.y - before.y,
          reachRef.current,
          view,
        ),
      );
    },
    [local, update],
  );

  const release = useCallback((event: PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(event.pointerId);
    trail.current = [];
  }, []);

  const onPointerUp = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      const speed = speedAtLift(trail.current, performance.now());
      const alone = pointers.current.size === 1;
      release(event);
      if (!alone || !dragged.current || !speed) return;
      if (event.pointerType !== "touch" || prefersStill()) return;
      glide(speed);
    },
    [glide, release],
  );

  // A drag that ends over a building must not open it.
  const onClickCapture = useCallback((event: MouseEvent<SVGSVGElement>) => {
    if (dragged.current) {
      event.stopPropagation();
      event.preventDefault();
      dragged.current = false;
    }
  }, []);

  const zoomBy = useCallback(
    (factor: number) => {
      fly((current, view) =>
        zoomAt(
          current,
          factor,
          { x: view.width / 2, y: view.height / 2 },
          reachRef.current,
          view,
        ),
      );
    },
    [fly],
  );

  const fitAll = useCallback(() => {
    fly((_current, view) => fit(boundsRef.current, view));
  }, [fly]);

  const travelTo = useCallback(
    (to: Bounds, atOnce = false) => {
      fly((_current, view) => opening(to, view), atOnce ? "none" : "far");
    },
    [fly],
  );

  const flyTo = useCallback(
    (point: ScreenPoint, inset: Inset = NO_INSET) => {
      fly((current, view) => focus(current, point, view, inset));
    },
    [fly],
  );

  const flyToAt = useCallback(
    (point: ScreenPoint, at: ScreenPoint) => {
      fly((current, view) => focusAt(current, point, view, at));
    },
    [fly],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<SVGSVGElement>) => {
      const pan: Record<string, [number, number]> = {
        ArrowLeft: [KEY_PAN, 0],
        ArrowRight: [-KEY_PAN, 0],
        ArrowUp: [0, KEY_PAN],
        ArrowDown: [0, -KEY_PAN],
      };

      if (event.key in pan) {
        const [dx, dy] = pan[event.key];
        fly((current, view) => panBy(current, dx, dy, reachRef.current, view));
      } else if (event.key === "+" || event.key === "=") {
        zoomBy(KEY_ZOOM);
      } else if (event.key === "-" || event.key === "_") {
        zoomBy(1 / KEY_ZOOM);
      } else if (event.key === "0") {
        fitAll();
      } else {
        return;
      }
      event.preventDefault();
    },
    [fitAll, fly, zoomBy],
  );

  return {
    ref: setElement,
    camera,
    viewport,
    flying: flight !== "none",
    travelling: flight === "far",
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: release,
      onClickCapture,
      onKeyDown,
    },
    flyTo,
    flyToAt,
    fitAll,
    travelTo,
    zoomBy,
  };
}

const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const midpoint = (a: ScreenPoint, b: ScreenPoint): ScreenPoint => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

const distance = (a: ScreenPoint, b: ScreenPoint): number =>
  Math.hypot(a.x - b.x, a.y - b.y);
