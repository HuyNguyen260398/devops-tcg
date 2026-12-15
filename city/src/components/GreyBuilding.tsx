import type { KeyboardEvent } from "react";
import { pointsAttr, type ScreenPoint } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";

interface GreyBuildingProps {
  readonly building: WorldBuilding;
  readonly selected: boolean;
  readonly onSelect: (id: string) => void;
}

const up = ({ x, y }: ScreenPoint, by: number): ScreenPoint => ({
  x,
  y: y - by,
});

const mid = (a: ScreenPoint, b: ScreenPoint): ScreenPoint => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

// Monospace text, so a label's width follows from its length.
const LABEL_FONT = 13;
const CHAR_W = LABEL_FONT * 0.6;

// A plain isometric block in its district's colour, with a roof that hints
// at the building kind. Phase 4 swaps this for each district's own art.
export function GreyBuilding({
  building,
  selected,
  onSelect,
}: GreyBuildingProps) {
  const { concept, district, shape, ground } = building;
  const [top, right, bottom, left] = ground;
  const h = shape.height;

  // Inset the walls a little so neighbouring plots read as separate houses.
  const inset = (p: ScreenPoint, by = 0.16): ScreenPoint => ({
    x: p.x + (building.centre.x - p.x) * by,
    y: p.y + (building.centre.y - p.y) * by,
  });
  const T = inset(top);
  const R = inset(right);
  const B = inset(bottom);
  const L = inset(left);
  const [Tu, Ru, Bu, Lu] = [T, R, B, L].map((p) => up(p, h));
  const fill = `var(--${district.colorToken})`;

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
      onClick={() => onSelect(concept.id)}
      onKeyDown={onKeyDown}
    >
      <polygon className="building-ring" points={pointsAttr(ground)} />
      <polygon className="building-shadow" points={pointsAttr([T, R, B, L])} />
      <g className="building-body" fill={fill}>
        {shape.roof === "cone" ? (
          <RoundBody T={T} R={R} B={B} L={L} h={h} />
        ) : (
          <>
            <polygon points={pointsAttr([L, B, Bu, Lu])} />
            <polygon
              className="shade-left"
              points={pointsAttr([L, B, Bu, Lu])}
            />
            <polygon points={pointsAttr([B, R, Ru, Bu])} />
            <polygon
              className="shade-right"
              points={pointsAttr([B, R, Ru, Bu])}
            />
            <Roof kind={shape.roof} T={Tu} R={Ru} B={Bu} L={Lu} />
          </>
        )}
      </g>
      <BuildingLabel building={building} />
    </g>
  );
}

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
  const { concept, shape, ground } = building;
  const label = concept.title;
  const width = label.length * CHAR_W + 18;
  const roofTop =
    Math.min(ground[0].y, ground[1].y, ground[3].y) -
    shape.height -
    roofRise(shape.roof);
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

const roofRise = (roof: WorldBuilding["shape"]["roof"]): number =>
  ({ flat: 0, gable: 16, pyramid: 26, dome: 18, canopy: 12, cone: 22 })[roof];

interface FaceProps {
  readonly T: ScreenPoint;
  readonly R: ScreenPoint;
  readonly B: ScreenPoint;
  readonly L: ScreenPoint;
}

function Roof({ kind, T, R, B, L }: FaceProps & { kind: string }) {
  const centre = mid(L, R);

  switch (kind) {
    case "gable": {
      const ridgeBack = up(mid(T, L), 16);
      const ridgeFront = up(mid(R, B), 16);
      return (
        <>
          <polygon
            className="roof"
            points={pointsAttr([T, R, ridgeFront, ridgeBack])}
          />
          <polygon
            className="roof shade-left"
            points={pointsAttr([ridgeBack, ridgeFront, B, L])}
          />
          <polygon points={pointsAttr([R, B, ridgeFront])} />
        </>
      );
    }
    case "pyramid": {
      const apex = up(centre, 26);
      return (
        <>
          <polygon className="roof" points={pointsAttr([T, R, apex])} />
          <polygon
            className="roof shade-left"
            points={pointsAttr([L, B, apex])}
          />
          <polygon
            className="roof shade-right"
            points={pointsAttr([B, R, apex])}
          />
        </>
      );
    }
    case "dome": {
      const rx = (R.x - L.x) / 4;
      return (
        <>
          <polygon className="roof" points={pointsAttr([T, R, B, L])} />
          <path
            className="roof"
            d={`M ${centre.x - rx} ${centre.y} A ${rx} ${rx * 0.9} 0 0 1 ${centre.x + rx} ${centre.y} Z`}
          />
        </>
      );
    }
    case "canopy": {
      const lift = (p: ScreenPoint) => up(p, 12);
      return (
        <>
          <polygon className="roof" points={pointsAttr([T, R, B, L])} />
          <polygon
            className="roof canopy"
            points={pointsAttr([T, R, B, L].map(lift))}
          />
        </>
      );
    }
    default:
      return <polygon className="roof" points={pointsAttr([T, R, B, L])} />;
  }
}

function RoundBody({ T, R, B, L, h }: FaceProps & { h: number }) {
  const cx = (L.x + R.x) / 2;
  const cy = (T.y + B.y) / 2;
  const rx = (R.x - L.x) / 2.3;
  const ry = rx / 2;
  const apex = { x: cx, y: cy - h - 22 };

  return (
    <>
      <path
        d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L ${cx + rx} ${cy - h} A ${rx} ${ry} 0 0 1 ${cx - rx} ${cy - h} Z`}
      />
      <path
        className="shade-right"
        d={`M ${cx} ${cy + ry} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L ${cx + rx} ${cy - h} L ${cx} ${cy - h + ry} Z`}
      />
      <polygon
        className="roof"
        points={pointsAttr([
          { x: cx - rx * 1.1, y: cy - h },
          { x: cx + rx * 1.1, y: cy - h },
          apex,
        ])}
      />
    </>
  );
}
