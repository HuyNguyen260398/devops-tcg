import type { WorldBuilding } from "@/lib/world";
import {
  box,
  opening,
  plotFrame,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { flatBlock, FlatBlockParts, iwan, IwanParts, Shadow } from "./parts";

// OSI Model: the seven-storey windcatcher. A tall square tower rises from
// a house in seven storeys, one per layer, alternating sand and clay
// brick from the physical layer at the bottom to the application layer
// at the top, where the vents open to the wind.
const HOUSE: Block = { u: 0.2, v: 0.3, w: 1.4, d: 1.4, h: 0.7 };
const SHAFT = { u: 0.62, v: 0.72, w: 0.56, d: 0.56 } as const;
const STOREY = 0.3;
const LAYERS = 7;
const HEAD = HOUSE.h + STOREY * LAYERS;

const geometry = (frame: Frame) => {
  const storeys = Array.from({ length: LAYERS }, (_, i) =>
    box(frame, { ...SHAFT, z: HOUSE.h + STOREY * i, h: STOREY }),
  );
  const top: Block = { ...SHAFT, z: HEAD - STOREY, h: STOREY };
  const vent = (face: "left" | "right", at: number) =>
    opening(frame, top, face, {
      at,
      width: 0.07,
      bottom: 0.05,
      height: 0.2,
    });
  return {
    shadow: box(frame, { ...HOUSE, h: 0 }).top,
    house: flatBlock(frame, HOUSE),
    portal: iwan(frame, HOUSE, "left", { at: 0.1, width: 0.36, height: 0.5 }),
    storeys,
    cap: box(frame, {
      u: SHAFT.u - 0.04,
      v: SHAFT.v - 0.04,
      z: HEAD,
      w: SHAFT.w + 0.08,
      d: SHAFT.d + 0.08,
      h: 0.06,
    }),
    vents: (["left", "right"] as const).flatMap((face) =>
      [0.09, 0.245, 0.4].map((at) => vent(face, at)),
    ),
  };
};

function LayerTower({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <Shadow points={g.shadow} />
      <g className="building-body">
        <FlatBlockParts part={g.house} />
        <IwanParts part={g.portal} />
        {g.storeys.map((faces, i) => (
          <Solid
            key={i}
            faces={faces}
            fill={i % 2 === 0 ? "relay-adobe" : "relay-clay"}
          />
        ))}
        <Solid faces={g.cap} fill="relay-tile" />
        {g.vents.slice(0, 3).map((d) => (
          <Shape key={d} d={d} fill="relay-lapis" />
        ))}
        <g className="detail">
          {g.vents.slice(3).map((d) => (
            <Shape key={d} d={d} fill="relay-lapis" />
          ))}
        </g>
      </g>
    </>
  );
}

export const LAYER_TOWER: ArtEntry = {
  Art: LayerTower,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, [geometry(frame).cap.top]);
  },
};
