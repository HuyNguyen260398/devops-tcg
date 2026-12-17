import { DISTRICT_GROUND } from "@/art/ground";
import { DistrictStreets } from "@/art/town/Roads";
import type { District } from "@/data/districts";
import { pointsAttr } from "@/lib/iso";
import { districtGround, districtLabelAt } from "@/lib/world";

const NAME_FONT = 22;

// A district's ground, drawn under its buildings.
export function DistrictIsland({ district }: { readonly district: District }) {
  const Feature = DISTRICT_GROUND[district.id];

  return (
    <>
      <polygon
        className="district-ground"
        data-district={district.id}
        points={pointsAttr(districtGround(district))}
        fill={`var(--${district.colorToken})`}
      />
      <DistrictStreets district={district} />
      {Feature ? <Feature district={district} /> : null}
    </>
  );
}

// A district's name, drawn above every building so none can cover it.
export function DistrictName({ district }: { readonly district: District }) {
  const label = districtLabelAt(district);
  const width = district.title.length * NAME_FONT * 0.6 + 28;

  return (
    <g
      className="district-name"
      transform={`translate(${label.x} ${label.y})`}
      aria-hidden="true"
    >
      <rect
        x={-width / 2}
        y={-NAME_FONT}
        width={width}
        height={NAME_FONT * 2}
        rx={8}
      />
      <text y={NAME_FONT * 0.36} textAnchor="middle" fontSize={NAME_FONT}>
        {district.title}
      </text>
    </g>
  );
}
