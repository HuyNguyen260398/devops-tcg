import { memo } from "react";
import { LOTS } from "@/lib/lots";
import { pavingPath } from "@/lib/roadShapes";

// Every block of ground the roads leave over is a small park: one lawn path
// for all of them, under the districts and buildings, over the roads.
const LAWN = pavingPath(LOTS.flat());

// The lawns only: each park's trees are props (lib/props.ts), drawn in the
// painter's order with the buildings.
// Memoised: the map re-renders on every step of a pan, and this never changes.
export const Parks = memo(function Parks() {
  return (
    <g className="town-parks" aria-hidden="true">
      <path className="park-lawn" d={LAWN} />
    </g>
  );
});
