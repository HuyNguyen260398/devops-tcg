import { memo } from "react";
import { ROADS } from "@/lib/roads";
import { kerbPath, pavingPath } from "@/lib/roadShapes";
import { EXITS } from "@/lib/outskirts";
import { centreLinePath, zebraPath } from "@/lib/streets";

// Every road in town as a few paths: asphalt for the carriageways, a pale
// sidewalk along every kerb (one wide outlined stroke drawn twice, so it
// edges the plots and the parks as well), dashed centre lines and zebra
// crossings. The square is paved over by TownSquare.
const carriageway = [...ROADS.values()].filter((t) => t.kind !== "square");
const ASPHALT = pavingPath(carriageway);
const KERB = kerbPath([...ROADS.values()], EXITS);
const CENTRE_LINES = centreLinePath();
const ZEBRAS = zebraPath();

// Memoised: the map re-renders on every step of a pan, and this never changes.
export const TownRoads = memo(function TownRoads() {
  return (
    <g className="town-roads" aria-hidden="true">
      <path className="road-paving" d={ASPHALT} />
      <path className="sidewalk-edge" d={KERB} />
      <path className="sidewalk" d={KERB} />
      <path className="road-line" d={CENTRE_LINES} />
      <path className="road-zebra" d={ZEBRAS} />
    </g>
  );
});
