import type { ScreenPoint } from "@/lib/iso";

// SVG shapes as plain runs of points.

export interface Outline {
  readonly points: ScreenPoint[];
  readonly closed: boolean;
}

// A curve is cut into as few straight pieces as keep it this close to the
// drawing, in map pixels. Most curves are tiny, and every piece costs a phone
// both the download and the drawing.
const CLOSE = 0.12;
const MOST_CURVE_STEPS = 8;
const ARC_STEP = 0.45; // radians, at most as fine as this

// A curve strays from its pieces by how sharply it bends, over their number
// squared.
const curveSteps = (handles: readonly ScreenPoint[]): number => {
  const bend = Math.max(
    ...handles
      .slice(2)
      .map((p, i) =>
        Math.hypot(
          p.x - 2 * handles[i + 1].x + handles[i].x,
          p.y - 2 * handles[i + 1].y + handles[i].y,
        ),
      ),
  );
  const degree = handles.length - 1;
  const strays = (degree * (degree - 1) * bend) / 8;
  return Math.min(
    MOST_CURVE_STEPS,
    Math.max(2, Math.ceil(Math.sqrt(strays / CLOSE))),
  );
};

const blend = (points: readonly ScreenPoint[], t: number): ScreenPoint => {
  if (points.length === 1) return points[0];
  return blend(
    points.slice(1).map((p, i) => ({
      x: points[i].x + (p.x - points[i].x) * t,
      y: points[i].y + (p.y - points[i].y) * t,
    })),
    t,
  );
};

// An elliptical arc without tilt: the only kind the art draws.
const arc = (
  from: ScreenPoint,
  to: ScreenPoint,
  rx: number,
  ry: number,
  large: boolean,
  sweep: boolean,
): ScreenPoint[] => {
  const x = (from.x - to.x) / 2 / rx;
  const y = (from.y - to.y) / 2 / ry;
  const reach =
    (large === sweep ? -1 : 1) *
    Math.sqrt(Math.max(0, 1 / (x * x + y * y) - 1));
  const [cx, cy] = [reach * y, -reach * x];
  const start = Math.atan2(y - cy, x - cx);
  let turn = Math.atan2(-y - cy, -x - cx) - start;
  if (sweep && turn < 0) turn += Math.PI * 2;
  if (!sweep && turn > 0) turn -= Math.PI * 2;
  const step = Math.max(ARC_STEP, Math.sqrt((8 * CLOSE) / Math.max(rx, ry)));
  const steps = Math.max(3, Math.ceil(Math.abs(turn) / step));
  return Array.from({ length: steps }, (_, i) => {
    const t = start + (turn * (i + 1)) / steps;
    return i === steps - 1
      ? to
      : {
          x: (cx + Math.cos(t)) * rx + (from.x + to.x) / 2,
          y: (cy + Math.sin(t)) * ry + (from.y + to.y) / 2,
        };
  });
};

export const outlinesOf = (d: string): Outline[] => {
  const tokens = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? [];
  const outlines: Outline[] = [];
  let points: ScreenPoint[] = [];
  let at: ScreenPoint = { x: 0, y: 0 };
  let start = at;
  let command = "";
  let i = 0;

  const finish = (closed: boolean) => {
    if (points.length > 1) outlines.push({ points, closed });
    points = [];
  };
  const go = (...next: ScreenPoint[]) => {
    points.push(...next);
    at = next[next.length - 1];
  };

  while (i < tokens.length) {
    if (/[a-df-z]/i.test(tokens[i])) command = tokens[i++];
    const from = at;
    const relative = command === command.toLowerCase();
    const base = relative ? from : { x: 0, y: 0 };
    const number = () => Number(tokens[i++]);
    const point = () => ({ x: number() + base.x, y: number() + base.y });
    const curve = (count: number) => {
      const handles = [from, ...Array.from({ length: count }, point)];
      const steps = curveSteps(handles);
      go(
        ...Array.from({ length: steps }, (_, k) =>
          k === steps - 1 ? handles[count] : blend(handles, (k + 1) / steps),
        ),
      );
    };

    switch (command.toUpperCase()) {
      case "M":
        finish(false);
        start = point();
        go(start);
        command = relative ? "l" : "L";
        break;
      case "L":
        go(point());
        break;
      case "H":
        go({ x: number() + base.x, y: from.y });
        break;
      case "V":
        go({ x: from.x, y: number() + base.y });
        break;
      case "Q":
        curve(2);
        break;
      case "C":
        curve(3);
        break;
      case "A": {
        const [rx, ry, , large, sweep] = [1, 2, 3, 4, 5].map(number);
        go(...arc(from, point(), rx, ry, large === 1, sweep === 1));
        break;
      }
      case "Z":
        finish(true);
        at = start;
        // More drawing after a close starts where the last shape began.
        if (tokens[i] && !/m/i.test(tokens[i])) points.push(start);
        break;
      default:
        throw new Error(`the model cannot read "${command}" in "${d}"`);
    }
  }
  finish(false);
  return outlines;
};

// Any SVG shape as a path.
export const pathOf = (element: Element): string => {
  const n = (name: string) => Number(element.getAttribute(name) ?? 0);
  switch (element.tagName) {
    case "path":
      return element.getAttribute("d") ?? "";
    case "polygon":
      return `M${element.getAttribute("points")}Z`;
    case "rect":
      return `M${n("x")} ${n("y")}h${n("width")}v${n("height")}h${-n("width")}Z`;
    case "line":
      return `M${n("x1")} ${n("y1")}L${n("x2")} ${n("y2")}`;
    case "ellipse":
    case "circle": {
      const rx = n("rx") || n("r");
      const ry = n("ry") || n("r");
      const [cx, cy] = [n("cx"), n("cy")];
      return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
    }
    default:
      throw new Error(`the model cannot read a <${element.tagName}>`);
  }
};

export type Matrix = readonly [number, number, number, number, number, number];
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

const times = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

export const parseTransform = (transform: string): Matrix =>
  [...transform.matchAll(/(\w+)\(([^)]*)\)/g)].reduce<Matrix>(
    (m, [, name, list]) => {
      const n = list
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (name === "translate") return times(m, [1, 0, 0, 1, n[0], n[1] ?? 0]);
      if (name === "scale") return times(m, [n[0], 0, 0, n[1] ?? n[0], 0, 0]);
      if (name === "matrix") return times(m, n as unknown as Matrix);
      throw new Error(`the model cannot read "${transform}"`);
    },
    IDENTITY,
  );

// How far an element has been moved within `root`, and the point its
// outermost move put it at.
export const placementOf = (
  element: Element,
  root: Element,
): { readonly matrix: Matrix; readonly anchor: ScreenPoint } | null => {
  const moves: Matrix[] = [];
  for (
    let e: Element | null = element;
    e !== null && e !== root;
    e = e.parentElement
  ) {
    const transform = e.getAttribute("transform");
    if (transform) moves.unshift(parseTransform(transform));
  }
  return moves.length === 0
    ? null
    : {
        matrix: moves.reduce(times, IDENTITY),
        anchor: { x: moves[0][4], y: moves[0][5] },
      };
};

export const applyMatrix = (m: Matrix, { x, y }: ScreenPoint): ScreenPoint => ({
  x: m[0] * x + m[2] * y + m[4],
  y: m[1] * x + m[3] * y + m[5],
});
