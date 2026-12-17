import { CourierRobot } from "@/art/avatar/CourierRobot";
import type { Walker } from "./useWalker";

// The courier robot on the map. Its position is written by the walker
// straight onto this group, so React renders it only when it turns or
// reaches a new tile. It is decoration: the live region says where it goes.
export function Avatar({
  walker,
}: {
  readonly walker: Pick<Walker, "ref" | "tile" | "facing" | "walking">;
}) {
  const { ref, tile, facing, walking } = walker;
  return (
    <g
      ref={ref}
      className="city-avatar"
      aria-hidden="true"
      data-tile={`${tile.col},${tile.row}`}
      data-walking={walking ? "" : undefined}
    >
      <CourierRobot facing={facing} />
    </g>
  );
}
