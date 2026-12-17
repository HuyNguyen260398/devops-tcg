import { memo, type KeyboardEvent } from "react";
import { pointsAttr } from "@/lib/iso";
import { DOORS } from "@/lib/roads";
import type { WorldBuilding } from "@/lib/world";
import { artFor } from "@/art/registry";

interface BuildingShellProps {
  readonly building: WorldBuilding;
  readonly selected: boolean;
  readonly onSelect: (id: string) => void;
}

// Monospace text, so a label's width follows from its length.
const LABEL_FONT = 13;
const CHAR_W = LABEL_FONT * 0.6;

// Everything a reader can touch: the named button, its keyboard handling,
// the selection ring and the label. What the building looks like is its
// art's business, drawn inside and hidden from assistive technology.
export const BuildingShell = memo(function BuildingShell({
  building,
  selected,
  onSelect,
}: BuildingShellProps) {
  const { concept, district, ground } = building;
  const { Art } = artFor(concept.id);
  const door = DOORS.get(concept.id);

  const onKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(concept.id);
    }
  };

  return (
    <g
      className="city-building"
      role="button"
      tabIndex={0}
      aria-label={concept.title}
      aria-pressed={selected}
      data-building={concept.id}
      data-district={district.id}
      data-door={door ? `${door.col},${door.row}` : undefined}
      onClick={() => onSelect(concept.id)}
      onKeyDown={onKeyDown}
    >
      <polygon className="building-ring" points={pointsAttr(ground)} />
      <g className="building-art" aria-hidden="true">
        <Art building={building} />
      </g>
      <BuildingLabel building={building} />
    </g>
  );
});

// The building's name in a pill above its roof. It sits inside the
// building's group (shown on hover and focus) and, for the open building, again
// in a layer above the whole city so nothing nearer hides it.
export function BuildingLabel({
  building,
  className = "building-label",
}: {
  readonly building: WorldBuilding;
  readonly className?: string;
}) {
  const { concept, ground } = building;
  const label = concept.title;
  const width = label.length * CHAR_W + 18;
  const roofTop =
    Math.min(ground[0].y, ground[1].y, ground[3].y) -
    artFor(concept.id).top(building);
  const x = (ground[1].x + ground[3].x) / 2;

  return (
    <g
      className={className}
      transform={`translate(${x} ${roofTop - 14})`}
      aria-hidden="true"
    >
      <rect
        x={-width / 2}
        y={-LABEL_FONT}
        width={width}
        height={LABEL_FONT * 2}
        rx={LABEL_FONT}
      />
      <text y={LABEL_FONT * 0.36} textAnchor="middle" fontSize={LABEL_FONT}>
        {label}
      </text>
    </g>
  );
}
