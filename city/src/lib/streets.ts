import { CITY_SIZE, RING } from "@/data/cityGrid";
import { COL_BANDS, ROW_BANDS, type Band } from "@/data/roads";
import { toScreen, type TilePoint } from "./iso";
import { ROADS, tileKey } from "./roads";

// The street dressing. Every straight stretch of road between two crossings
// is a segment. Each segment gets a dashed centre line, and a zebra crossing
// at an end where it meets a major road (two lanes, or the square). Each
// major segment also gets a street lamp on its kerb nearer the middle of
// town, and every third one a parked car. Pure data: art/town draws it.

export type Axis = "col" | "row";

export interface Segment {
  // A "row" segment runs down the rows, inside a band of columns; a "col"
  // segment runs along the columns, inside a band of rows.
  readonly axis: Axis;
  readonly band: Band;
  // Its first tile along the axis, and one past its last.
  readonly from: number;
  readonly to: number;
}

const ringBands = (size: number): Band[] => [
  { from: 0, width: RING },
  { from: size - RING, width: RING },
];

// Roads that run down the rows (a band of columns), and along the columns.
const DOWN: readonly Band[] = [...ringBands(CITY_SIZE.cols), ...COL_BANDS];
const ALONG: readonly Band[] = [...ringBands(CITY_SIZE.rows), ...ROW_BANDS];

const crossingBands = (axis: Axis) => (axis === "row" ? ALONG : DOWN);
const lengthOf = (axis: Axis) =>
  axis === "row" ? CITY_SIZE.rows : CITY_SIZE.cols;

const bandAt = (bands: readonly Band[], n: number) =>
  bands.find((b) => n >= b.from && n < b.from + b.width);

// A point on a segment's road: `along` its axis, `across` its band.
export const pointOn = (
  { axis, band }: Pick<Segment, "axis" | "band">,
  along: number,
  across: number,
): TilePoint =>
  axis === "row"
    ? { col: band.from + across, row: along }
    : { col: along, row: band.from + across };

const kindAt = (tile: TilePoint) => ROADS.get(tileKey(tile))?.kind;

const segmentsOf = (axis: Axis): Segment[] => {
  const roads = axis === "row" ? DOWN : ALONG;
  const out: Segment[] = [];
  for (const band of roads) {
    let start = -1;
    for (let n = 0; n <= lengthOf(axis); n++) {
      const kind =
        n < lengthOf(axis) ? kindAt(pointOn({ axis, band }, n, 0)) : undefined;
      const open =
        kind !== undefined &&
        kind !== "square" &&
        !bandAt(crossingBands(axis), n);
      if (open && start < 0) start = n;
      if (!open && start >= 0) {
        out.push({ axis, band, from: start, to: n });
        start = -1;
      }
    }
  }
  return out;
};

export const SEGMENTS: readonly Segment[] = [
  ...segmentsOf("row"),
  ...segmentsOf("col"),
];

const isMajor = (band: Band | undefined) => (band?.width ?? 0) >= 2;

// Whether tile `n` along a segment's axis, just past one of its ends, is a
// major road or the square.
export const meetsMajor = (seg: Segment, n: number): boolean => {
  if (n < 0 || n >= lengthOf(seg.axis)) return false;
  return (
    isMajor(bandAt(crossingBands(seg.axis), n)) ||
    kindAt(pointOn(seg, n, 0)) === "square"
  );
};

const round = (n: number) => Math.round(n * 100) / 100;
const line = (a: TilePoint, b: TilePoint) => {
  const p = toScreen(a);
  const q = toScreen(b);
  return `M${round(p.x)} ${round(p.y)}L${round(q.x)} ${round(q.y)}`;
};

// A dashed line down the middle of every segment, as one path.
export const centreLinePath = (): string =>
  SEGMENTS.map((s) =>
    line(
      pointOn(s, s.from + 0.2, s.band.width / 2),
      pointOn(s, s.to - 0.2, s.band.width / 2),
    ),
  ).join("");

// How far a zebra stands back from the crossing it guards.
export const ZEBRA_SETBACK = 0.32;

// A zebra across the road at each end that meets a major road, as one
// path: a thick dashed stroke, so its dashes are the stripes.
export const zebraPath = (): string =>
  SEGMENTS.flatMap((s) => {
    const ends: number[] = [];
    if (meetsMajor(s, s.from - 1)) ends.push(s.from + ZEBRA_SETBACK);
    if (meetsMajor(s, s.to)) ends.push(s.to - ZEBRA_SETBACK);
    return ends.map((n) =>
      line(pointOn(s, n, 0.1), pointOn(s, n, s.band.width - 0.1)),
    );
  }).join("");

export interface Fixture {
  readonly at: TilePoint;
  readonly axis: Axis;
  // Which of the car colours, for a car.
  readonly tone: number;
}

// How far a lamp stands in from the kerb.
export const LAMP_INSET = 0.14;

const MAJOR = SEGMENTS.filter((s) => isMajor(s.band) && s.to - s.from >= 2);

// The kerb nearer the middle of town, so no lamp stands outside the ring.
const innerKerb = ({ axis, band }: Segment) => {
  const middle = (axis === "row" ? CITY_SIZE.cols : CITY_SIZE.rows) / 2;
  return band.from + band.width / 2 < middle
    ? band.width - LAMP_INSET
    : LAMP_INSET;
};

export const LAMPS: readonly Fixture[] = MAJOR.map((s) => ({
  at: pointOn(s, (s.from + s.to) / 2, innerKerb(s)),
  axis: s.axis,
  tone: 0,
}));

// Cars park in the lane by the outer kerb, a third of the way along.
export const CAR_TONES = 3;
export const CARS: readonly Fixture[] = MAJOR.filter((_, i) => i % 3 === 1).map(
  (s, i) => ({
    at: pointOn(
      s,
      s.from + (s.to - s.from) * 0.3,
      innerKerb(s) === LAMP_INSET ? s.band.width - 0.3 : 0.3,
    ),
    axis: s.axis,
    tone: i % CAR_TONES,
  }),
);
