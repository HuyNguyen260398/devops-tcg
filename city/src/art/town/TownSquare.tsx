import { TOWN_SQUARE } from "@/data/roads";
import { footprintCorners } from "@/lib/iso";
import { box, cylinder, frameOf, ring } from "../kit";
import { Line, Shape, Solid } from "../Kit";

// The Town Square: where every avenue meets and the courier robot sets out.
// Large flags, a notice board naming the six neighbourhoods, two benches and
// a tree at each corner. Civic only: no monument and no sacred site.
const frame = frameOf(footprintCorners(TOWN_SQUARE, TOWN_SQUARE), TOWN_SQUARE);
const { cols, rows } = TOWN_SQUARE;

const FLAG = 2;
const flagLines = [
  ...Array.from({ length: cols / FLAG - 1 }, (_, i) => {
    const u = (i + 1) * FLAG;
    const a = box(frame, { u, v: 0, w: 0, d: rows, h: 0 }).top;
    return `M${a[0].x} ${a[0].y}L${a[3].x} ${a[3].y}`;
  }),
  ...Array.from({ length: rows / FLAG - 1 }, (_, i) => {
    const v = (i + 1) * FLAG;
    const a = box(frame, { u: 0, v, w: cols, d: 0, h: 0 }).top;
    return `M${a[0].x} ${a[0].y}L${a[1].x} ${a[1].y}`;
  }),
].join("");

const TREES = [
  { u: 0.8, v: 0.8 },
  { u: cols - 0.8, v: 0.8 },
  { u: 0.8, v: rows - 0.8 },
  { u: cols - 0.8, v: rows - 0.8 },
] as const;

const BENCHES = [
  { u: 2.2, v: 5.6 },
  { u: 5.0, v: 5.6 },
] as const;

export function TownSquare() {
  return (
    <g className="town-square" aria-hidden="true">
      <Shape
        points={box(frame, { u: 0, v: 0, w: cols, d: rows, h: 0 }).top}
        fill="square"
        className="square-paving"
      />
      <Line d={flagLines} className="square-flags" />
      <g className="notice-board">
        <Solid
          faces={box(frame, { u: 3.55, v: 3.9, w: 0.12, d: 0.12, h: 0.9 })}
          fill="timber"
        />
        <Solid
          faces={box(frame, { u: 4.35, v: 3.9, w: 0.12, d: 0.12, h: 0.9 })}
          fill="timber"
        />
        <Solid
          faces={box(frame, {
            u: 3.45,
            v: 3.86,
            z: 0.45,
            w: 1.1,
            d: 0.1,
            h: 0.6,
          })}
          fill="timber"
          top="timber"
        />
      </g>
      <g className="detail">
        {BENCHES.map(({ u, v }) => (
          <Solid
            key={`${u},${v}`}
            faces={box(frame, { u, v, w: 0.9, d: 0.3, h: 0.22 })}
            fill="timber"
          />
        ))}
        {TREES.map(({ u, v }) => (
          <g key={`${u},${v}`}>
            <Shape
              d={cylinder(frame, { u, v, z: 0, r: 0.06, h: 0.4 }).body}
              fill="timber"
              shade="right"
            />
            <Shape
              d={ring(frame, { u, v, z: 0.45, r: 0.42 })}
              fill="leaf"
              shade="left"
            />
            <Shape
              d={ring(frame, { u, v, z: 0.62, r: 0.28 })}
              fill="leaf"
              shade="top"
            />
          </g>
        ))}
      </g>
    </g>
  );
}
