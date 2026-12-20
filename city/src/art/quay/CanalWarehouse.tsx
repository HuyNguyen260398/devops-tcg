import { pointsAttr } from "@/lib/iso";
import type { WorldBuilding } from "@/lib/world";
import {
  box,
  plotFrame,
  project,
  riseOf,
  type Frame,
  type Point3,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import { canalHouse, CanalHouseParts, shadowOf } from "./canalHouse";

// Kafka: a canal warehouse with a crate conveyor. A tall, plain warehouse
// with loading doors stacked up its neck-gabled front; a belt runs down
// from the middle door to the quay and carries crates out in the order
// they were loaded, onto a stack that waits for whoever collects them:
// an ordered, durable log that producers fill and consumers read.
const BELT = { u0: 0.62, u1: 1.02, v0: 1.2, v1: 1.95, z0: 0.65, z1: 0.08 };
const ON_BELT = [0.2, 0.5] as const;

const along = (t: number): Point3 => ({
  u: BELT.u0 + 0.07,
  v: BELT.v0 + (BELT.v1 - BELT.v0) * t,
  z: BELT.z0 + (BELT.z1 - BELT.z0) * t,
});

const geometry = (frame: Frame) => {
  const p = (u: number, v: number, z: number) => project(frame, { u, v, z });
  const leg = (v: number) => {
    const t = (v - BELT.v0) / (BELT.v1 - BELT.v0);
    const z = BELT.z0 + (BELT.z1 - BELT.z0) * t - 0.06;
    const a = p(BELT.u1 - 0.05, v, z);
    const b = p(BELT.u1 - 0.05, v, 0);
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  };

  return {
    house: canalHouse(frame, {
      block: { u: 0.2, v: 0.1, w: 1.3, d: 1.1, h: 1.75 },
      gable: { kind: "neck", rise: 0.75 },
      roofRise: 0.45,
      front: [
        { bottom: 0.3, height: 0.28, width: 0.17, at: [0.12, 1.01] },
        { bottom: 0.85, height: 0.28, width: 0.17, at: [0.12, 1.01] },
        { bottom: 1.4, height: 0.28, width: 0.17, at: [0.12, 1.01] },
      ],
      loading: [
        { bottom: 0.1, height: 0.42, width: 0.34, at: [0.48] },
        { bottom: 0.65, height: 0.4, width: 0.3, at: [0.5] },
        { bottom: 1.2, height: 0.4, width: 0.3, at: [0.5] },
      ],
      side: [
        { bottom: 0.4, height: 0.26, width: 0.16, at: [0.2, 0.55, 0.9] },
        { bottom: 1.1, height: 0.26, width: 0.16, at: [0.2, 0.55, 0.9] },
      ],
    }),
    belt: [
      p(BELT.u0, BELT.v0, BELT.z0),
      p(BELT.u1, BELT.v0, BELT.z0),
      p(BELT.u1, BELT.v1, BELT.z1),
      p(BELT.u0, BELT.v1, BELT.z1),
    ],
    beltSide: [
      p(BELT.u1, BELT.v0, BELT.z0),
      p(BELT.u1, BELT.v1, BELT.z1),
      p(BELT.u1, BELT.v1, BELT.z1 - 0.06),
      p(BELT.u1, BELT.v0, BELT.z0 - 0.06),
    ],
    legs: [leg(1.5), leg(1.8)],
    crates: ON_BELT.map((t) => {
      const { u, v, z } = along(t);
      return box(frame, { u, v: v - 0.09, z, w: 0.24, d: 0.18, h: 0.16 });
    }),
    stack: [
      box(frame, { u: 1.2, v: 1.55, w: 0.3, d: 0.3, h: 0.22 }),
      box(frame, { u: 1.24, v: 1.59, z: 0.22, w: 0.24, d: 0.24, h: 0.18 }),
      box(frame, { u: 1.58, v: 1.6, w: 0.26, d: 0.26, h: 0.2 }),
    ],
  };
};

function CanalWarehouse({ building }: ArtProps) {
  const g = geometry(plotFrame(building));

  return (
    <>
      {shadowOf(g.house)}
      <g className="building-body">
        <CanalHouseParts house={g.house} />
        <Shape points={g.belt} fill="quay-roof" shade="top" />
        <Shape points={g.beltSide} fill="quay-roof" shade="right" />
        <g className="detail">
          {g.legs.map((d) => (
            <Line key={d} d={d} />
          ))}
        </g>
        {g.crates.map((faces) => (
          <Solid key={pointsAttr(faces.top)} faces={faces} fill="quay-timber" />
        ))}
        {g.stack.map((faces) => (
          <Solid key={pointsAttr(faces.top)} faces={faces} fill="quay-timber" />
        ))}
      </g>
    </>
  );
}

export const CANAL_WAREHOUSE: ArtEntry = {
  Art: CanalWarehouse,
  top: (building: WorldBuilding) => {
    const frame = plotFrame(building);
    return riseOf(frame, geometry(frame).house.outline);
  },
};
