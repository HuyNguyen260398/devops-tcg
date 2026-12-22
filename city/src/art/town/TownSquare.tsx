import { memo } from "react";
import { TOWN_SQUARE } from "@/data/roads";
import { footprintCorners } from "@/lib/iso";
import { box, frameOf } from "../kit";
import { Line, Shape } from "../KitShapes";

// The Town Square: where every avenue meets and the courier robot sets out.
// Large flags underfoot; its notice board, benches and corner trees are
// props (lib/props.ts), drawn in the painter's order. Civic only: no monument and no sacred site.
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

// Memoised: the map re-renders on every step of a pan, and this never changes.
export const TownSquare = memo(function TownSquare() {
  return (
    <g className="town-square" aria-hidden="true">
      <Shape
        points={box(frame, { u: 0, v: 0, w: cols, d: rows, h: 0 }).top}
        fill="square"
        className="square-paving"
      />
      <Line d={flagLines} className="square-flags" />
    </g>
  );
});
