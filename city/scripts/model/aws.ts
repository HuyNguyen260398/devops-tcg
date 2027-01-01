import { PARK_CELLS, plotOf } from "@/data/cityGrid";
import { placements, worldTile } from "@/data/placements";
import { depthKey, type Footprint, type TilePoint } from "@/lib/iso";
import { PROPS, type TreeSpecies } from "@/lib/props";
import { EMPTY_MESH, type CityModel, type MeshData } from "@/scene/modelFormat";
import { slabs } from "@/towns/aws/ground";
import {
  lamps,
  PARK_KINDS,
  parks,
  parkTrees,
  plots,
  type ServicePlot,
} from "@/towns/aws/layout";
import { CENTRAL_PARK } from "@/towns/aws/place";
import { QUARTERS } from "@/towns/aws/services";
import { centralPark } from "./centralPark";
import { quarterMeshes } from "./quarters";
import { pictureOf, type Picture } from "./picture";
import { rgb, solids } from "./solids";

// Makes the second city. Its checked quarters have buildings of their own
// (quarters.ts). For the rest it takes the first city's, tinted by quarter,
// and that city's trees, small parks and lamps for all of it. Everything is
// stamped where towns/aws/layout.ts says.

// Counted apart from the first city's parts, which start at 1.
export const FIRST_PART = 1000;
const SHAPES = 82;
// Higher than any paving, in tiles.
const OVER_KERB = 0.08;
const PLOT: Footprint = { cols: 2, rows: 2 };

type Tint = readonly [number, number, number];
const CLOSED: Tint = [0.68, 0.66, 0.64];
// A quarter's colour, pale enough to leave a building its own.
const tintOf = (hex: string): Tint => {
  const [r, g, b] = rgb(hex).map((n) => Math.min(1, 0.62 + 0.38 * (n / 200)));
  return [r, g, b];
};

const middleOf = ({ positions, index }: MeshData, i: number) => {
  const mean = (axis: number) =>
    (positions[index[i] * 3 + axis] +
      positions[index[i + 1] * 3 + axis] +
      positions[index[i + 2] * 3 + axis]) /
    3;
  return { col: mean(0), row: mean(1), z: mean(2) };
};
type Middle = ReturnType<typeof middleOf>;

// The triangles `keep` picks, moved so that `at` is their origin.
const pick = (
  mesh: MeshData,
  at: TilePoint,
  keep: (middle: Middle, part: number) => boolean,
): MeshData => {
  const known = new Map<number, number>();
  const index: number[] = [];
  for (let i = 0; i < mesh.index.length; i += 3) {
    if (!keep(middleOf(mesh, i), mesh.parts[mesh.index[i]])) continue;
    for (const corner of mesh.index.subarray(i, i + 3)) {
      if (!known.has(corner)) known.set(corner, known.size);
      index.push(known.get(corner)!);
    }
  }
  const from = [...known.keys()];
  const three = (all: ArrayLike<number>) =>
    from.flatMap((i) => [all[i * 3], all[i * 3 + 1], all[i * 3 + 2]]);
  const origin = [at.col, at.row, 0];
  return {
    positions: Float32Array.from(
      three(mesh.positions),
      (n, i) => n - origin[i % 3],
    ),
    normals: Int8Array.from(three(mesh.normals)),
    colours: Uint8Array.from(three(mesh.colours)),
    materials: Uint8Array.from(from, (i) => mesh.materials[i]),
    parts: new Uint16Array(from.length),
    index: Uint32Array.from(index),
  };
};

interface Stamp {
  readonly mesh: MeshData;
  readonly at: TilePoint;
  readonly part?: number;
}

const tinted = (mesh: MeshData, tint: Tint): MeshData => ({
  ...mesh,
  colours: mesh.colours.map((n, i) => Math.round(n * tint[i % 3])),
});

// A closed service's own building: nearly grey, and as light as it was.
const faded = (mesh: MeshData): MeshData => {
  const { colours } = mesh;
  return {
    ...mesh,
    colours: colours.map((n, i) => {
      const first = i - (i % 3);
      const grey =
        (colours[first] + colours[first + 1] + colours[first + 2]) / 3;
      return Math.round(0.9 * (0.8 * grey + 0.2 * n));
    }),
  };
};

const merge = (stamps: readonly Stamp[]): MeshData => {
  const corners = stamps.reduce((n, s) => n + s.mesh.materials.length, 0);
  const length = stamps.reduce((n, s) => n + s.mesh.index.length, 0);
  const out: MeshData = {
    positions: new Float32Array(corners * 3),
    normals: new Int8Array(corners * 3),
    colours: new Uint8Array(corners * 3),
    materials: new Uint8Array(corners),
    parts: new Uint16Array(corners),
    index: new Uint32Array(length),
  };
  let first = 0;
  let next = 0;
  for (const { mesh, at, part = 0 } of stamps) {
    const count = mesh.materials.length;
    const origin = [at.col, at.row, 0];
    out.positions.set(
      mesh.positions.map((n, i) => n + origin[i % 3]),
      first * 3,
    );
    out.normals.set(mesh.normals, first * 3);
    out.colours.set(mesh.colours, first * 3);
    out.materials.set(mesh.materials, first);
    out.parts.fill(part, first, first + count);
    out.index.set(
      mesh.index.map((i) => i + first),
      next,
    );
    first += count;
    next += mesh.index.length;
  }
  return out;
};

// One of everything the second city is stamped from, about its own origin.
const stampsFrom = ({ city, casters, partIds, lamps: posts }: CityModel) => {
  const within =
    (at: TilePoint, margin: number) =>
    ({ col, row }: Middle) =>
      col > at.col - margin &&
      col < at.col + PLOT.cols + margin &&
      row > at.row - margin &&
      row < at.row + PLOT.rows + margin;

  const buildings = partIds.slice(0, SHAPES).map((id, i) => {
    const plot = placements.find(({ conceptId }) => conceptId === id)!;
    if (
      plot.footprint.cols !== PLOT.cols ||
      plot.footprint.rows !== PLOT.rows
    ) {
      throw new Error(`${id} does not stand on a 2x2 plot`);
    }
    const at = worldTile(plot);
    return {
      mesh: pick(city, at, (_, part) => part === i + 1),
      casters: pick(casters, at, within(at, 0.05)),
    };
  });

  const gardens = PARK_CELLS.slice(0, PARK_KINDS).map((cell) => {
    const at = plotOf(cell);
    const mine = within(at, 0.1);
    // A street lamp on the corner is not the garden's.
    const ofLamp = ({ col, row, z }: Middle) =>
      z > OVER_KERB &&
      posts.some((post) => Math.hypot(post.col - col, post.row - row) < 0.25);
    return pick(
      city,
      at,
      (middle, part) => part === 0 && mine(middle) && !ofLamp(middle),
    );
  });

  // What stands within `reach` of a spot, without the ground under it.
  const alone = (at: TilePoint, reach: number) =>
    pick(
      city,
      at,
      ({ col, row, z }, part) =>
        part === 0 &&
        z > OVER_KERB &&
        Math.hypot(col - at.col, row - at.row) < reach,
    );
  // Each kind of tree, taken where nothing else stands near one.
  const gap = (prop: (typeof PROPS)[number]) =>
    Math.min(
      ...PROPS.filter((other) => other !== prop).map(({ at }) =>
        Math.hypot(at.col - prop.at.col, at.row - prop.at.row),
      ),
    );
  const tree = (species: TreeSpecies) => {
    const [loneliest] = PROPS.filter(
      (prop) => prop.kind === "tree" && prop.species === species,
    ).sort((a, b) => gap(b) - gap(a));
    return alone(loneliest.at, Math.min(0.6, gap(loneliest) / 2));
  };

  return {
    buildings,
    gardens,
    trees: { pine: tree("pine"), oak: tree("oak"), lollipop: tree("lollipop") },
    lamp: alone(posts[0], 0.45),
    central: centralPark(),
  };
};

const ground = (): MeshData => {
  const mesh = solids();
  slabs.forEach(({ col, row, cols, rows, z, colour }) =>
    mesh.flat({ u: col, v: row, z, w: cols, d: rows }, colour),
  );
  return mesh.build();
};

const closedIds = new Set(
  QUARTERS.flatMap(({ services }) =>
    services.filter(({ closed }) => closed).map(({ id }) => id),
  ),
);
// How a service's building looks, and the walls out of sight that help cast its
// shadow. Its quarter's own has all its walls in its mesh.
const looksFrom = (borrowed: ReturnType<typeof stampsFrom>["buildings"]) => {
  const own = quarterMeshes();
  return ({ id, quarter, shape, kind }: ServicePlot) => {
    const { id: quarterId, colour } = QUARTERS[quarter];
    const closed = closedIds.has(id);
    if (kind !== undefined) {
      const mesh = own[quarterId][kind];
      return { mesh: closed ? faded(mesh) : mesh, casters: EMPTY_MESH };
    }
    const { mesh, casters } = borrowed[shape];
    return { mesh: tinted(mesh, closed ? CLOSED : tintOf(colour)), casters };
  };
};

const ORIGIN: TilePoint = { col: 0, row: 0 };

export const stampAws = (devops: CityModel): CityModel => {
  const from = stampsFrom(devops);
  const inOrder = [...plots].sort(
    (a, b) => depthKey(a.tile, a.footprint) - depthKey(b.tile, b.footprint),
  );
  // Copies of one thing follow each other, which packs to nearly nothing. The
  // depth test sorts out what hides what.
  const lookOf = looksFrom(from.buildings);
  const alike = inOrder
    .map((plot, i) => ({ plot, part: FIRST_PART + i, look: lookOf(plot) }))
    .sort((a, b) => a.plot.shape - b.plot.shape);
  const standing: Stamp[] = [
    ...alike.map(({ plot, part, look }) => ({
      mesh: look.mesh,
      at: plot.tile,
      part,
    })),
    ...from.gardens.flatMap((mesh, kind) =>
      parks
        .filter((_, i) => i % PARK_KINDS === kind)
        .map((at) => ({ mesh, at })),
    ),
    ...lamps.map((at) => ({ mesh: from.lamp, at })),
    ...Object.entries(from.trees).flatMap(([kind, mesh]) =>
      parkTrees
        .filter(({ species }) => species === kind)
        .map(({ at }) => ({ mesh, at })),
    ),
    ...Object.values(from.central).map((mesh) => ({
      mesh,
      at: CENTRAL_PARK,
    })),
  ];

  return {
    city: merge([{ mesh: ground(), at: ORIGIN }, ...standing]),
    casters: merge(
      alike.map(({ plot, look }) => ({ mesh: look.casters, at: plot.tile })),
    ),
    sails: EMPTY_MESH,
    hub: { u: 0, v: 0, z: 0 },
    cars: { se: [], sw: [], nw: [], ne: [] },
    robot: {
      se: EMPTY_MESH,
      sw: EMPTY_MESH,
      nw: EMPTY_MESH,
      ne: EMPTY_MESH,
    },
    lamps,
    partIds: inOrder.map(({ id }) => id),
    firstPart: FIRST_PART,
  };
};

// The same pieces as pictures, by file name.
export const awsPictures = (devops: CityModel): Record<string, Picture> => {
  const from = stampsFrom(devops);
  const lookOf = looksFrom(from.buildings);
  const named: [string, MeshData][] = [
    ...plots.map((plot): [string, MeshData] => [
      `shape-${plot.shape}${closedIds.has(plot.id) ? "-closed" : ""}`,
      lookOf(plot).mesh,
    ]),
    ...from.gardens.map((mesh, i): [string, MeshData] => [`park-${i}`, mesh]),
    ...Object.entries(from.trees).map(([species, mesh]): [string, MeshData] => [
      `tree-${species}`,
      mesh,
    ]),
    ["lamp", from.lamp],
    ...Object.entries(from.central).map(([piece, mesh]): [string, MeshData] => [
      `central-${piece}`,
      mesh,
    ]),
  ];
  return Object.fromEntries(
    [...new Map(named)].map(([name, mesh]) => [name, pictureOf(mesh)]),
  );
};
