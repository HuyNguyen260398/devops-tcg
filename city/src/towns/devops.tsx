import { DesertBehind, DesertInFront } from "@/art/town/Outskirts";
import { Parks } from "@/art/town/Parks";
import { PropArt } from "@/art/town/Props";
import { TownRoads } from "@/art/town/Roads";
import { TownSquare } from "@/art/town/TownSquare";
import { BuildingShell } from "@/components/BuildingShell";
import { Ground } from "@/components/Ground";
import { CITY_SIZE } from "@/data/cityGrid";
import { placements } from "@/data/placements";
import { SPAWN } from "@/data/roads";
import { depthKey } from "@/lib/iso";
import { PROPS } from "@/lib/props";
import { DEVOPS_ROADS } from "@/lib/roads";
import { worldBuildings } from "@/lib/world";
import { townOf, type Standing, type Town, type TownDrawing } from "./town";

// The first city, from the data it has always had.

export const devops: Town = townOf({
  id: "devops",
  name: "DevOps City",
  ground: { col: 0, row: 0, ...CITY_SIZE },
  spawn: SPAWN,
  roads: DEVOPS_ROADS,
  buildings: worldBuildings,
  tour: placements.map(({ conceptId }) => conceptId),
});

// The props before each building, back to front.
export const inSlots = (
  props: readonly Standing[],
): ReadonlyMap<number, readonly Standing[]> => {
  const slots = new Map<number, Standing[]>();
  [...props]
    .sort((a, b) => a.depth - b.depth)
    .forEach((item) =>
      slots.set(item.slot, [...(slots.get(item.slot) ?? []), item]),
    );
  return slots;
};

export const DevopsGround = () => (
  <>
    <Ground />
    <TownRoads />
    <Parks />
    <TownSquare />
  </>
);

export const devopsDrawing: TownDrawing = {
  Ground: ({ moving }) => (
    <>
      <DesertBehind moving={moving} />
      <DevopsGround />
    </>
  ),
  Front: DesertInFront,
  Shell: BuildingShell,
  // Worked out once.
  props: inSlots(
    PROPS.map((prop) => ({
      slot: devops.slotFor(prop.tile, prop.size),
      depth: depthKey(prop.tile, prop.size),
      node: <PropArt key={prop.id} prop={prop} />,
    })),
  ),
};
