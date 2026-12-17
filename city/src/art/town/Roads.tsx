import type { CSSProperties } from "react";
import type { District } from "@/data/districts";
import { ROADS } from "@/lib/roads";
import { centreLinePath, kerbPath, pavingPath } from "@/lib/roadShapes";

// The town's shared roads: the avenues, the short connecting lanes and the
// Town Square, as one paving path, one kerb and the avenues' centre line.
// Drawn on the bare ground, under every district.
const town = [...ROADS.values()].filter(
  ({ kind }) => kind === "avenue" || kind === "connector" || kind === "square",
);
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

// A district's own streets, paved in a deeper shade of its colour, over its
// ground and under its features and buildings.
const streetsOf = (district: District) =>
  [...ROADS.values()].filter((tile) => tile.district === district.id);

const STREETS = new Map<string, { paving: string; kerb: string }>();

export function DistrictStreets({ district }: { readonly district: District }) {
  if (!STREETS.has(district.id)) {
    const tiles = streetsOf(district);
    STREETS.set(district.id, {
      paving: pavingPath(tiles),
      kerb: kerbPath(tiles),
    });
  }
  const { paving, kerb } = STREETS.get(district.id)!;

  return (
    <g
      className="district-streets"
      data-district={district.id}
      style={{ "--street": `var(--${district.colorToken})` } as CSSProperties}
    >
      <path className="street-paving" d={paving} />
      <path className="street-kerb" d={kerb} />
    </g>
  );
}
