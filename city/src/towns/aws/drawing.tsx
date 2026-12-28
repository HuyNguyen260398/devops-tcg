import { memo, type ComponentType } from "react";
import {
  depthKey,
  footprintCorners,
  toScreen,
  type Bounds,
  type Footprint,
  type TilePoint,
} from "@/lib/iso";
import { lent } from "@/towns/lent";
import type { ShellProps, TownDrawing } from "@/towns/town";
import { slabs, type Slab } from "./ground";
import { CENTRAL_PARK } from "./place";
import { amongBuildings, aws, things, type ServiceBuilding } from "./town";

// The second city without 3D. Each thing in it is one picture that the build
// drew from the model (scripts/model/picture.ts): 282 buildings as live
// shapes would be too much to pan on a slow phone.

const { BuildingButton, inSlots } = lent;

// Where each picture goes, from its own origin, by its file's name.
export type Boxes = Readonly<Record<string, Bounds>>;

const Picture = ({
  name,
  at,
  boxes,
}: {
  readonly name: string;
  readonly at: TilePoint;
  readonly boxes: Boxes;
}) => {
  const { x, y } = toScreen(at);
  const { minX, minY, maxX, maxY } = boxes[name];
  return (
    <image
      href={`/towns/aws/${name}.svg`}
      x={x + minX}
      y={y + minY}
      width={maxX - minX}
      height={maxY - minY}
      pointerEvents="none"
    />
  );
};

// Everything flat, one shape for each run of a colour.
const slabPath = ({ col, row, cols, rows, z }: Slab) => {
  const corners = footprintCorners({ col, row }, { cols, rows });
  return `M${corners
    .map(
      ({ x, y }) =>
        `${Math.round(x * 10) / 10} ${Math.round((y - z * 32) * 10) / 10}`,
    )
    .join("L")}Z`;
};
const layers = slabs.reduce<{ colour: string; d: string }[]>((all, slab) => {
  const last = all.at(-1);
  if (last?.colour === slab.colour) last.d += slabPath(slab);
  else all.push({ colour: slab.colour, d: slabPath(slab) });
  return all;
}, []);

// What takes a tap: the plot, and the air over it as high as the building.
const hitPath = ({ ground, top }: ServiceBuilding) => {
  const [back, right, front, left] = ground;
  const up = Math.max(0, top + (left.y - back.y));
  return `M${left.x} ${left.y}L${front.x} ${front.y}L${right.x} ${right.y}V${right.y - up}L${back.x} ${back.y - up}L${left.x} ${left.y - up}Z`;
};

// Among things in one place in the order, what is nearer comes later. A long
// one counts as square: past its far end, something beside it is in front.
const depthOf = (tile: TilePoint, { cols, rows }: Footprint) => {
  const side = Math.min(cols, rows);
  return depthKey(tile, { cols: side, rows: side });
};

export const awsDrawing = (
  boxes: Boxes,
): Pick<TownDrawing, "Shell" | "props"> & {
  readonly Ground: ComponentType;
} => ({
  Ground: memo(function Ground() {
    return (
      <g aria-hidden="true">
        {layers.map(({ colour, d }, i) => (
          <path key={i} fill={colour} d={d} />
        ))}
        {/* The plaza, and what stands behind the fountain. All of it is low,
              so nothing behind the park reaches over it. */}
        <Picture name="central-back" at={CENTRAL_PARK} boxes={boxes} />
      </g>
    );
  }),
  Shell: memo(function Shell({ outline, ...props }: ShellProps) {
    const building = props.building as ServiceBuilding;
    const { id, tile, shape, closed } = building;
    return (
      <BuildingButton
        {...props}
        outline={outline}
        door={aws.roads.doors.get(id)}
      >
        <path className="building-hit" d={hitPath(building)} />
        <Picture
          name={`shape-${shape}${closed ? "-closed" : ""}`}
          at={tile}
          boxes={boxes}
        />
      </BuildingButton>
    );
  }),
  props: inSlots(
    things.map(({ name, at, tile, size }) => ({
      slot: amongBuildings(tile, size),
      depth: depthOf(tile, size),
      node: (
        <Picture
          key={`${name}@${at.col},${at.row}`}
          name={name}
          at={at}
          boxes={boxes}
        />
      ),
    })),
  ),
});
