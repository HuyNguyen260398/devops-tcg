import { ROADS } from "@/lib/roads";
import { centreLinePath, kerbPath, pavingPath } from "@/lib/roadShapes";

// Every road in town (the ring avenue, the lanes between the plots and the
// Town Square) as one paving path, one kerb and the avenue's centre line,
// drawn on the bare ground under everything else.
const town = [...ROADS.values()];
const TOWN_PAVING = pavingPath(town);
const TOWN_KERB = kerbPath(town);
const CENTRE_LINE = centreLinePath();

export function TownRoads() {
  return (
    <g className="town-roads" aria-hidden="true">
      <path className="road-paving" d={TOWN_PAVING} />
      <path className="road-kerb" d={TOWN_KERB} />
      <path className="road-line" d={CENTRE_LINE} />
    </g>
  );
}
