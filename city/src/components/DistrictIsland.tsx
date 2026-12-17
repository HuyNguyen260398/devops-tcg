import { DISTRICT_GROUND } from "@/art/ground";
import { DistrictStreets } from "@/art/town/Roads";
import type { District } from "@/data/districts";
import { pointsAttr } from "@/lib/iso";
import { districtGround } from "@/lib/world";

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
