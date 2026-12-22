import { memo } from "react";
import { TILE_H, TILE_W, pointsAttr } from "@/lib/iso";
import { worldGround } from "@/lib/world";

// The world's ground: one diamond filled with a repeating isometric grid.
// A pattern keeps the whole grid to a handful of elements.
// Memoised: the map re-renders on every step of a pan, and this never changes.
export const Ground = memo(function Ground() {
  return (
    <g className="ground" aria-hidden="true">
      <defs>
        <pattern
          id="city-grid"
          width={TILE_W}
          height={TILE_H}
          patternUnits="userSpaceOnUse"
        >
          <path
            className="grid-line"
            d={`M 0 ${TILE_H / 2} L ${TILE_W / 2} 0 L ${TILE_W} ${TILE_H / 2} L ${TILE_W / 2} ${TILE_H} Z`}
          />
        </pattern>
      </defs>
      <polygon className="ground-top" points={pointsAttr(worldGround)} />
      <polygon
        points={pointsAttr(worldGround)}
        fill="url(#city-grid)"
        className="ground-grid"
      />
    </g>
  );
});
