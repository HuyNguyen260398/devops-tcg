import { ShapeUtils, Vector2 } from "three";
import type { Point3 } from "@/art/kit";
import type { BlockSolid, Recording, RoundSolid } from "@/art/record";
import { TILE_H, TILE_W, type ScreenPoint } from "@/lib/iso";
import {
  LAMP,
  PLAIN,
  STEPS,
  WATER,
  WINDOW,
  type Material,
  type MeshData,
} from "@/scene/modelFormat";
import { Z_SCALE } from "@/scene/pose";
import { applyMatrix, outlinesOf, pathOf, placementOf } from "./outline";
import type { Paint, Rgb } from "./paint";

// Turns the city's drawing back into the 3D shapes it was projected from. A
// recorded point knows its own place. A shape with only a few such points
// lies on the plane they give, and one with none lies on whatever was drawn
// behind it in the same group, or stands upright like a cut-out.

type Triple = readonly [number, number, number];
type Corners = readonly [Point3, Point3, Point3];

const UP: Point3 = { u: 0, v: 0, z: 1 };
// A cut-out has no side of its own, so it is lit as a gentle slope.
const CUTOUT: Point3 = { u: 0.35, v: 0.5, z: 0.79 };

// Drawing order on the ground, as heights. Kerbs stand proud; the rest only
// has to keep its order.
const GROUND_LAYER = 0.002;
const LINE_HEIGHT = 0.03;
const KERB_EDGE_HEIGHT = 0.05;
const KERB_HEIGHT = 0.075;
// The highway runs on under the town's edge, so all of it lies between the
// sand (scene/CityScene.ts) and the ground, in its own drawing order.
const HIGHWAY_BASE = -6 / STEPS;
// Drawing order on a building, as steps towards the viewer. Only shapes on
// one plane need it: a door lies over its wall, and a knob over the door. A
// step is the smallest the packed model can hold.
const FIRST_LAYER = 6 / STEPS;
const LAYER = 1 / STEPS;
// A shape drawn over something further in front of it than this is no detail
// of it, and stays where it is.
const MOST_BURIED = 1.5;

export class MeshBuilder {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colours: number[] = [];
  private readonly materials: number[] = [];
  private readonly parts: number[] = [];

  get triangles() {
    return this.materials.length / 3;
  }

  // One triangle, wound to face the way it is lit once the scene stands the
  // axes up (height is y there). Flat unless given a normal for each corner.
  triangle(
    corners: Corners,
    paint: { colour: Rgb; material: Material; part: number },
    normals?: Corners,
  ) {
    const [a, b, c] = corners;
    const e = [b.u - a.u, (b.z - a.z) * Z_SCALE, b.v - a.v];
    const f = [c.u - a.u, (c.z - a.z) * Z_SCALE, c.v - a.v];
    const across: Triple = [
      e[1] * f[2] - e[2] * f[1],
      e[2] * f[0] - e[0] * f[2],
      e[0] * f[1] - e[1] * f[0],
    ];
    const length = Math.hypot(...across);
    if (length < 1e-9) return;
    // Of a flat shape's two sides, the drawing shows the one the viewer sees.
    const towards = across[0] + across[1] * Z_SCALE + across[2] >= 0 ? 1 : -1;
    const flat: Point3 = {
      u: (across[0] / length) * towards,
      z: (across[1] / length) * towards,
      v: (across[2] / length) * towards,
    };
    const lit = normals ?? [flat, flat, flat];
    const faces =
      across[0] * lit[0].u + across[1] * lit[0].z + across[2] * lit[0].v;
    (faces >= 0 ? [0, 1, 2] : [0, 2, 1]).forEach((k) => {
      const { u, v, z } = corners[k];
      this.positions.push(u, v, z);
      this.normals.push(
        ...[lit[k].u, lit[k].v, lit[k].z].map((n) => Math.round(n * 127)),
      );
      this.colours.push(...paint.colour);
      this.materials.push(paint.material);
      this.parts.push(paint.part);
    });
  }

  build(): MeshData {
    return {
      positions: new Float32Array(this.positions),
      normals: new Int8Array(this.normals),
      colours: new Uint8Array(this.colours),
      materials: new Uint8Array(this.materials),
      parts: new Uint16Array(this.parts),
      index: Uint32Array.from(this.materials, (_, i) => i),
    };
  }
}

// The place on screen point (x, y) that stands `z` high.
const placeAt = ({ x, y }: ScreenPoint, z: number): Point3 => ({
  u: x / TILE_W + y / TILE_H + z,
  v: y / TILE_H - x / TILE_W + z,
  z,
});
const onScreen = ({ u, v, z }: Point3): Seen => ({
  x: ((u - v) * TILE_W) / 2,
  y: ((u + v) * TILE_H) / 2 - z * TILE_H,
  z,
});

interface Seen extends ScreenPoint {
  readonly z: number;
}
type Heights = (at: ScreenPoint) => number;

// Heights over the plane through three seen points, if they are not in line.
const planeThrough = (a: Seen, b: Seen, c: Seen): Heights | null => {
  const [bx, by, cx, cy] = [b.x - a.x, b.y - a.y, c.x - a.x, c.y - a.y];
  const area = bx * cy - cx * by;
  if (Math.abs(area) < 2) return null;
  const px = ((b.z - a.z) * cy - (c.z - a.z) * by) / area;
  const py = (bx * (c.z - a.z) - cx * (b.z - a.z)) / area;
  return ({ x, y }) => a.z + px * (x - a.x) + py * (y - a.y);
};

// A drawn triangle as the viewer sees it, and the box it fits in.
interface Surface {
  readonly corners: readonly [Seen, Seen, Seen];
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}
const surfaceOf = (triangle: Corners): Surface => {
  const corners = triangle.map(onScreen) as [Seen, Seen, Seen];
  const [xs, ys] = [corners.map(({ x }) => x), corners.map(({ y }) => y)];
  return {
    corners,
    left: Math.min(...xs) - 1,
    right: Math.max(...xs) + 1,
    top: Math.min(...ys) - 1,
    bottom: Math.max(...ys) + 1,
  };
};

// The nearest surface drawn so far under a point of the screen.
const surfaceBehind = (
  at: ScreenPoint,
  surfaces: readonly Surface[],
): { readonly z: number; readonly heights: Heights } | null => {
  let nearest = -Infinity;
  let found: Surface | null = null;
  for (const surface of surfaces) {
    if (
      at.x < surface.left ||
      at.x > surface.right ||
      at.y < surface.top ||
      at.y > surface.bottom
    ) {
      continue;
    }
    const [a, b, c] = surface.corners;
    const area = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
    if (Math.abs(area) < 1e-3) continue;
    const s = ((at.x - a.x) * (c.y - a.y) - (c.x - a.x) * (at.y - a.y)) / area;
    const t = ((b.x - a.x) * (at.y - a.y) - (at.x - a.x) * (b.y - a.y)) / area;
    if (s < -0.01 || t < -0.01 || s + t > 1.01) continue;
    const z = a.z + s * (b.z - a.z) + t * (c.z - a.z);
    if (z > nearest) {
      nearest = z;
      found = surface;
    }
  }
  return (
    found && {
      z: nearest,
      heights: planeThrough(...found.corners) ?? (() => nearest),
    }
  );
};

// How far towards the viewer a shape has to come to be seen over everything
// drawn before it, which is what drawing it later means. Mostly nothing; a
// roof's sunken floor, say, is drawn over the solid block of its parapet.
const buriedBy = (
  shape: readonly Surface[],
  surfaces: readonly Surface[],
): number =>
  shape.reduce((most, { corners: [a, b, c] }) => {
    const middle = {
      x: (a.x + b.x + c.x) / 3,
      y: (a.y + b.y + c.y) / 3,
      z: (a.z + b.z + c.z) / 3,
    };
    return [middle, a, b, c].reduce((deepest, corner) => {
      // A little inside the corner, clear of any edge the two share.
      const at = {
        x: corner.x + (middle.x - corner.x) * 0.15,
        y: corner.y + (middle.y - corner.y) * 0.15,
        z: corner.z + (middle.z - corner.z) * 0.15,
      };
      const over = surfaceBehind(at, surfaces);
      return over ? Math.max(deepest, over.z - at.z) : deepest;
    }, most);
  }, 0);

// The same triangles, brought forward if earlier ones would hide them.
const broughtForward = (
  triangles: readonly Corners[],
  surfaces: readonly Surface[],
): readonly Corners[] => {
  const buried = buriedBy(triangles.map(surfaceOf), surfaces);
  if (buried <= 0 || buried >= MOST_BURIED) return triangles;
  const rise = buried + LAYER;
  return triangles.map(
    (corners) =>
      corners.map(({ u, v, z }) => ({
        u: u + rise,
        v: v + rise,
        z: z + rise,
      })) as unknown as Corners,
  );
};

// Names a plane, so shapes that share one can be told apart from the rest.
const planeKey = (heights: Heights): string =>
  [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 0, y: 100 },
  ]
    .map((at) => Math.round(heights(at) * 20))
    .join();

// Height gained for each screen pixel up a sheet that faces the viewer. The
// sheet leans back, so it climbs less than an upright one.
const LEAN = 3 / 4 / TILE_H;

const upright =
  (foot: Seen): Heights =>
  ({ y }) =>
    foot.z + (foot.y - y) / TILE_H;

const RINGS = 5;

// A round shape's outline from its foot to its top: radius, height, and which
// way it faces there.
const profileOf = (solid: RoundSolid) => {
  const facing = (out: number, up: number) => {
    const length = Math.hypot(out, up);
    return { out: out / length, up: up / length };
  };
  switch (solid.kind) {
    case "cone": {
      const side = facing(solid.h * Z_SCALE, solid.r - solid.top);
      return [
        { r: solid.r, z: solid.z, ...side },
        { r: solid.top, z: solid.z + solid.h, ...side },
      ];
    }
    case "disc":
      return [
        { r: solid.r, z: solid.z, out: 0, up: 1 },
        { r: 0, z: solid.z, out: 0, up: 1 },
      ];
    default: {
      const ball = solid.kind === "ball";
      const height = ball ? solid.r / Z_SCALE : solid.rise;
      const from = ball ? -Math.PI / 2 : 0;
      return Array.from({ length: RINGS + 1 }, (_, i) => {
        const angle = from + ((Math.PI / 2 - from) * i) / RINGS;
        return {
          r: Math.max(0, Math.cos(angle) * solid.r),
          z: solid.z + Math.sin(angle) * height,
          ...facing(
            Math.cos(angle) / solid.r,
            Math.sin(angle) / (height * Z_SCALE),
          ),
        };
      });
    }
  }
};

const roundTriangles = (
  solid: RoundSolid,
): { corners: Corners; normals: Corners }[] => {
  const sides = solid.r > 0.3 ? 20 : solid.r > 0.1 ? 10 : 7;
  const profile = profileOf(solid);
  const at = (ring: (typeof profile)[number], side: number) => {
    const angle = (side / sides) * Math.PI * 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return {
      place: {
        u: solid.u + ring.r * cos,
        v: solid.v + ring.r * sin,
        z: ring.z,
      },
      normal: { u: ring.out * cos, v: ring.out * sin, z: ring.up },
    };
  };
  return profile.slice(1).flatMap((upper, i) =>
    Array.from({ length: sides }, (_, side) => {
      const lower = profile[i];
      const [a, b] = [at(lower, side), at(lower, side + 1)];
      const [c, d] = [at(upper, side + 1), at(upper, side)];
      return [
        ...(lower.r > 1e-3 ? [[a, b, c]] : []),
        ...(upper.r > 1e-3 ? [[a, c, d]] : []),
      ].map((three) => ({
        corners: three.map(({ place }) => place) as unknown as Corners,
        normals: three.map(({ normal }) => normal) as unknown as Corners,
      }));
    }).flat(),
  );
};

const materialOf = (token: string | null, isWindow: boolean): Material => {
  if (isWindow) return WINDOW;
  if (!token) return PLAIN;
  if (/-(water|sea|canal)\b/.test(token)) return WATER;
  return /lamp/.test(token) && !/post/.test(token) ? LAMP : PLAIN;
};

const mix = (a: Rgb, b: Rgb, t: number): Rgb =>
  [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as unknown as Rgb;

const FLAT = ".town-roads,.town-parks,.town-square,.highway,.ground";
const GROUPS =
  ".city-building,.city-avatar,.landform,.habitat,.welcome-sign,.city-tree,.notice-board,.vehicle";
// Shapes in screen space that lie on the ground rather than stand on it.
const LYING =
  ".oasis-grass,.oasis-water,.prairie-ground,.den-ground,ellipse.burrow,ellipse.burrow-hole";
// Small plants and rocks drawn straight onto the desert.
const LOOSE = ".shrub,.desert-rock,.telegraph-pole";
// Not part of the picture, or not part of the model: a hawk is in the sky.
const SKIPPED =
  ".building-ring,.building-label,.building-shadow,.robot-shadow,.ground-grid,.city-car,.hawk,defs,animateMotion";

export interface LiftOptions {
  readonly recording: Recording;
  readonly paintOf: (element: Element) => Paint;
  // Where a shape's triangles go, or null to leave it out.
  readonly into: (
    element: Element,
  ) => { readonly mesh: MeshBuilder; readonly part: number } | null;
  // Set for a drawing that lies in the plane facing the viewer: the screen
  // point its mesh is made about.
  readonly facingViewer?: ScreenPoint;
}

export const liftDrawing = (
  root: Element,
  { recording, paintOf, into, facingViewer }: LiftOptions,
): void => {
  const groups = new Map<
    Element,
    { surfaces: Surface[]; layers: Map<string, number> }
  >();
  let groundLayers = 0;
  let highwayLayers = 0;
  let groundColour: Rgb = [0, 0, 0];

  // The height on screen of the foot of a cut-out drawn from several shapes.
  const footOf = (host: Element): number => {
    const shapes = host.matches("g")
      ? [...host.querySelectorAll("path,ellipse,circle,polygon")]
      : [host];
    return Math.max(
      ...shapes.flatMap((shape) => {
        const placed = placementOf(shape, root);
        return outlinesOf(pathOf(shape)).flatMap(({ points }) =>
          points.map((p) => (placed ? applyMatrix(placed.matrix, p) : p).y),
        );
      }),
    );
  };

  for (const element of root.querySelectorAll(
    "polygon,path,ellipse,circle,rect,line",
  )) {
    if (element.closest(SKIPPED)) continue;
    const target = into(element);
    if (!target) continue;
    const paint = paintOf(element);
    if (paint.hidden) continue;
    const { mesh, part } = target;
    const flat = element.closest(FLAT) !== null;
    const host = flat
      ? root
      : (element.closest(GROUPS) ?? element.parentElement!);
    const group = groups.get(host) ?? {
      surfaces: [],
      layers: new Map<string, number>(),
    };
    groups.set(host, group);

    const d = pathOf(element);
    const hole = recording.openingFor(d);
    const material = materialOf(
      paint.token,
      hole !== null &&
        hole.bottom > 0.05 &&
        hole.height < 0.7 &&
        hole.width < 0.6,
    );
    const placed = placementOf(element, root);

    const round = placed || flat ? null : recording.roundFor(d);
    if (round && paint.fill) {
      const ink = { colour: paint.fill, material, part };
      const triangles = roundTriangles(round);
      const shape = triangles.map(({ corners }) => corners);
      // A flat ring may be the sunken floor of whatever stands round it.
      const placedShape =
        round.kind === "disc" ? broughtForward(shape, group.surfaces) : shape;
      placedShape.forEach((corners, i) =>
        mesh.triangle(corners, ink, triangles[i].normals),
      );
      group.surfaces.push(...placedShape.map(surfaceOf));
      continue;
    }

    const known = new Map<ScreenPoint, Seen>();
    const outlines = outlinesOf(d).map(({ points, closed }) => ({
      closed,
      points: points.map((p) => {
        const at = placed ? applyMatrix(placed.matrix, p) : p;
        const place = placed || flat ? null : recording.pointAt(p.x, p.y);
        if (place) known.set(at, { ...at, z: place.z });
        return at;
      }),
    }));
    if (outlines.length === 0) continue;

    // Where the shape stands: how high each of its screen points is.
    const seen = [...known.values()];
    let heights: Heights | null = null;
    let cutout = false;
    if (facingViewer) {
      cutout = true;
      heights = ({ y }) => (facingViewer.y - y) * LEAN;
    } else if (flat || element.matches(LYING)) {
      heights = () => 0;
    } else {
      for (let i = 1; i < seen.length - 1 && !heights; i += 1) {
        heights = planeThrough(seen[0], seen[i], seen[i + 1]);
      }
      if (!heights && seen.length === 0) {
        const all = outlines.flatMap(({ points }) => points);
        const middle = {
          x: all.reduce((sum, { x }) => sum + x, 0) / all.length,
          y: all.reduce((sum, { y }) => sum + y, 0) / all.length,
        };
        const anchor = placed
          ? recording.pointAt(placed.anchor.x, placed.anchor.y)
          : null;
        if (anchor) {
          cutout = true;
          heights = upright(onScreen(anchor));
        } else {
          const behind = surfaceBehind(middle, group.surfaces);
          // A detail lies within the surface it is drawn on. Something that
          // hangs over the edges, like a crown on its trunk, stands up in
          // front of it instead.
          const within = all.filter((p) => {
            const under = surfaceBehind(p, group.surfaces);
            return (
              under && behind && Math.abs(under.z - behind.heights(p)) < 0.15
            );
          });
          if (behind && within.length > all.length / 2) {
            heights = behind.heights;
          } else if (behind) {
            cutout = true;
            heights = upright({ ...middle, z: behind.z });
          }
        }
      }
      if (!heights) {
        cutout = true;
        const own = element.matches(LOOSE)
          ? element
          : (element.closest("g") ?? element);
        heights = upright(seen[0] ?? { x: 0, y: footOf(own), z: 0 });
      }
    }

    const plane = planeKey(heights);
    const order = (group.layers.get(plane) ?? 0) + 1;
    group.layers.set(plane, order);

    const isKerb = element.matches(".sidewalk");
    const isKerbEdge = element.matches(".sidewalk-edge");
    const layer = element.closest(".highway")
      ? HIGHWAY_BASE + (highwayLayers += 1) / STEPS
      : !flat
        ? FIRST_LAYER + order * LAYER
        : isKerb
          ? KERB_HEIGHT
          : isKerbEdge
            ? KERB_EDGE_HEIGHT
            : !paint.fill
              ? LINE_HEIGHT
              : element.closest(".ground")
                ? 0
                : GROUND_LAYER * (groundLayers += 1);
    // Nothing the drawing shows is under the ground.
    const standing = (at: ScreenPoint) =>
      facingViewer
        ? heights(at)
        : Math.max(0, cutout ? heights(at) : (known.get(at)?.z ?? heights(at)));
    const lift = (at: ScreenPoint): Point3 =>
      placeAt(
        facingViewer
          ? { x: at.x - facingViewer.x, y: at.y - facingViewer.y }
          : at,
        standing(at) + layer,
      );
    const unburied = (triangles: readonly Corners[]) =>
      flat || facingViewer
        ? triangles
        : broughtForward(triangles, group.surfaces);
    const facing = cutout ? CUTOUT : flat ? UP : null;
    const normals = facing ? ([facing, facing, facing] as const) : undefined;

    if (paint.fill) {
      if (flat) groundColour = paint.fill;
      const ink = { colour: paint.fill, material, part };
      const triangles: Corners[] = [];
      for (const { points } of outlines) {
        const [first, last] = [points[0], points[points.length - 1]];
        const loop =
          Math.hypot(first.x - last.x, first.y - last.y) < 0.01
            ? points.slice(0, -1)
            : points;
        if (loop.length < 3) continue;
        const flatLoop = loop.map(({ x, y }) => new Vector2(x, y));
        for (const three of ShapeUtils.triangulateShape(flatLoop, [])) {
          triangles.push(three.map((k) => lift(loop[k])) as unknown as Corners);
        }
      }
      const risen = unburied(triangles);
      risen.forEach((corners) => mesh.triangle(corners, ink, normals));
      if (!flat) group.surfaces.push(...risen.map(surfaceOf));
      // A filled shape's outline is left to the scene, which draws edges.
      continue;
    }
    if (!paint.stroke) continue;

    // A line drawing keeps its lines, as thin strips facing the viewer.
    const dark = paint.stroke[0] + paint.stroke[1] + paint.stroke[2] < 200;
    const scale = placed ? Math.hypot(placed.matrix[0], placed.matrix[1]) : 1;
    const half =
      ((paint.strokeWidth * scale) / 2) *
      (isKerbEdge ? 0.92 : dark && !flat ? 0.65 : 1);
    // The sun does the kerb's outlining, so its drawn edge is softened.
    const colour = isKerbEdge
      ? mix(paint.stroke, groundColour, 0.75)
      : paint.stroke;
    const strips: Corners[] = [];
    const strip = (a: ScreenPoint, b: ScreenPoint, cap: number) => {
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      if (length < 1e-3) return;
      const [dx, dy] = [(b.x - a.x) / length, (b.y - a.y) / length];
      const [from, to] = [lift(a), lift(b)];
      const corner = (end: Point3, along: number, side: number): Point3 => {
        const x = dx * along * cap - dy * side * half;
        const y = dy * along * cap + dx * side * half;
        return {
          u: end.u + x / TILE_W + y / TILE_H + 0.004,
          v: end.v + y / TILE_H - x / TILE_W + 0.004,
          z: end.z + (flat ? 0 : 0.004),
        };
      };
      const [p, q] = [corner(from, -1, 1), corner(to, 1, 1)];
      const [r, s] = [corner(to, 1, -1), corner(from, -1, -1)];
      strips.push([p, q, r], [p, r, s]);
    };
    for (const { points, closed } of outlines) {
      const run = closed ? [...points, points[0]] : points;
      for (let i = 0; i + 1 < run.length; i += 1) {
        const [a, b] = [run[i], run[i + 1]];
        if (!paint.dash) {
          strip(a, b, half * (paint.squareCap ? 0.35 : 0.5));
          continue;
        }
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        const [on, off = on] = paint.dash;
        // Heights along a dashed line are even: they are all on the ground.
        const along = (t: number) => ({
          x: a.x + ((b.x - a.x) * t) / length,
          y: a.y + ((b.y - a.y) * t) / length,
        });
        for (let t = 0; t < length; t += on + off) {
          strip(along(t), along(Math.min(length, t + on)), 0);
        }
      }
    }
    const n = flat ? UP : CUTOUT;
    unburied(strips).forEach((corners) =>
      mesh.triangle(corners, { colour, material: PLAIN, part }, [n, n, n]),
    );
  }
};

// Every side of a block and its roof, seen or not, to cast shadows.
export const castBlock = (mesh: MeshBuilder, solid: BlockSolid): void => {
  const { u, v, z, w, d, h } = solid;
  const [u1, v1, eaves] = [u + w, v + d, z + h];
  const ink = { colour: [0, 0, 0] as const, material: PLAIN, part: 0 } as const;
  const face = (...points: Triple[]) => {
    const [a, ...rest] = points.map(([pu, pv, pz]) => ({
      u: pu,
      v: pv,
      z: pz,
    }));
    rest
      .slice(1)
      .forEach((c, i) => mesh.triangle([a, rest[i], c], ink, [UP, UP, UP]));
  };

  if (solid.kind === "box") {
    face([u, v, z], [u1, v, z], [u1, v, eaves], [u, v, eaves]);
    face([u, v1, z], [u1, v1, z], [u1, v1, eaves], [u, v1, eaves]);
    face([u, v, z], [u, v1, z], [u, v1, eaves], [u, v, eaves]);
    face([u1, v, z], [u1, v1, z], [u1, v1, eaves], [u1, v, eaves]);
    face([u, v, eaves], [u1, v, eaves], [u1, v1, eaves], [u, v1, eaves]);
    return;
  }
  // The drawing already holds all four slopes of a pyramid roof.
  if (solid.kind === "hip") return;
  const ridge = eaves + solid.rise;
  if (solid.axis === "u") {
    const m = v + d / 2;
    face([u, v, eaves], [u1, v, eaves], [u1, m, ridge], [u, m, ridge]);
    face([u, v1, eaves], [u1, v1, eaves], [u1, m, ridge], [u, m, ridge]);
    face([u, v, eaves], [u, v1, eaves], [u, m, ridge]);
    face([u1, v, eaves], [u1, v1, eaves], [u1, m, ridge]);
  } else {
    const m = u + w / 2;
    face([u, v, eaves], [u, v1, eaves], [m, v1, ridge], [m, v, ridge]);
    face([u1, v, eaves], [u1, v1, eaves], [m, v1, ridge], [m, v, ridge]);
    face([u, v, eaves], [u1, v, eaves], [m, v, ridge]);
    face([u, v1, eaves], [u1, v1, eaves], [m, v1, ridge]);
  }
};
