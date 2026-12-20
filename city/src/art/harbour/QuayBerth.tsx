import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  parapet,
  plotFrame,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";

// Kubernetes Node: a quay berth. A raised stone quay facing the bay, with
// a fishermen's boathouse (a Milos syrma) at its back: a wide blue boat door
// at quay level and a small room on top. Bollards on the edge are where the
// boats, the pods, are made fast.
const quay: Block = { u: 0, v: 0.1, w: 2, d: 1.8, h: 0.25 };
const boathouse: Block = { u: 0.15, v: 0.2, z: 0.25, w: 1.15, d: 0.85, h: 0.6 };
const room: Block = { u: 0.25, v: 0.3, z: 0.85, w: 0.7, d: 0.55, h: 0.45 };
const BOLLARDS = [0.55, 1.15, 1.7] as const;

const geometry = (frame: Frame) => ({
  shadow: box(frame, { ...quay, h: 0 }).top,
  quay: box(frame, quay),
  boathouse: box(frame, boathouse),
  boathouseRim: parapet(frame, boathouse, { height: 0.1 }),
  room: box(frame, room),
  roomRim: parapet(frame, room, { height: 0.1 }),
  boatDoor: opening(
    frame,
    boathouse,
    "right",
    { at: 0.12, width: 0.62, bottom: 0, height: 0.48 },
    { arch: true },
  ),
  roomDoor: opening(frame, room, "right", {
    at: 0.15,
    width: 0.2,
    bottom: 0,
    height: 0.36,
  }),
  roomWindow: opening(frame, room, "left", {
    at: 0.25,
    width: 0.2,
    bottom: 0.15,
    height: 0.18,
  }),
  bollards: BOLLARDS.map((v) =>
    cylinder(frame, { u: 1.85, v, z: 0.25, r: 0.07, h: 0.18 }),
  ),
  edge: box(frame, { u: 1.9, v: 0.1, z: 0.25, w: 0, d: 1.8, h: 0 }).top,
});

function QuayBerth({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      <polygon className="building-shadow" points={pointsAttr(g.shadow)} />
      <g className="building-body">
        <Solid faces={g.quay} fill="harbour-stone" />
        <Line
          className="detail"
          d={`M ${g.edge[0].x} ${g.edge[0].y} L ${g.edge[3].x} ${g.edge[3].y}`}
        />
        <Solid faces={g.boathouse} fill="harbour-wall" />
        <Solid faces={g.boathouseRim} fill="harbour-wall" />
        <Shape points={g.boathouseRim.floor} fill="harbour-stone" />
        <Shape d={g.boatDoor} fill="harbour-trim" />
        <Solid faces={g.room} fill="harbour-wall" />
        <Solid faces={g.roomRim} fill="harbour-wall" />
        <Shape points={g.roomRim.floor} fill="harbour-stone" />
        <Shape d={g.roomDoor} fill="harbour-accent" />
        <g className="detail">
          <Shape d={g.roomWindow} fill="harbour-trim" />
          {g.bollards.map(({ body, top }) => (
            <g key={body}>
              <Shape d={body} fill="harbour-trim" shade="right" />
              <Shape d={top} fill="harbour-trim" shade="top" />
            </g>
          ))}
        </g>
      </g>
    </>
  );
}

export const QUAY_BERTH: ArtEntry = {
  Art: QuayBerth,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, [geometry(frame).roomRim.top]);
  },
};
