import { WATER, type MeshData } from "@/scene/modelFormat";
import { CENTRAL_PARK } from "@/towns/aws/place";
import { solids, type Spot } from "./solids";

// The second city's central park, from its own top corner: a round plaza
// with a fountain in three tiers, clipped hedges with flowers, and benches on
// the middle walk. Its lawns are ground (towns/aws/ground.ts), and its trees
// are stamped like the city's others.

const STONE = "#e6d9c2";
const PALE = "#f4ead8";
const DARK = "#cdbd9f";
const POOL = "#5fb3cf";
const SPRAY = "#dff3f7";
const HEDGE = "#6f9a5c";
const FLOWERS = ["#e0685a", "#f0b93f", "#c66fa3", "#f6efe2"];
const TIMBER = "#a8754a";
const LEGS = "#5b4636";

const MIDDLE = { u: CENTRAL_PARK.cols / 2, v: CENTRAL_PARK.rows / 2 };

type Solids = ReturnType<typeof solids>;

const plaza = (into: Solids) => {
  const ring = (r0: number, z0: number, r1: number, z1: number, hex: string) =>
    into.ring(
      MIDDLE,
      { from: { r: r0, z: z0 }, to: { r: r1, z: z1 }, sides: 32 },
      hex,
    );
  ring(2.1, 0.066, 2.1, 0.08, DARK);
  ring(2.1, 0.08, 1.75, 0.08, DARK);
  ring(1.75, 0.082, 0, 0.082, PALE);
};

const hedge = (into: Solids, across: -1 | 1, down: -1 | 1) => {
  const u = MIDDLE.u + across * 1.95 - 0.35;
  const v = MIDDLE.v + down * 1.72 - 0.1;
  into.box({ u, v, z: 0.07, w: 0.7, d: 0.2, h: 0.18 }, HEDGE);
  for (let i = 0; i < 4; i++) {
    into.box(
      {
        u: u + 0.06 + i * 0.16,
        v: v + 0.24,
        z: 0.07,
        w: 0.09,
        d: 0.09,
        h: 0.1,
      },
      FLOWERS[(i + (across > 0 ? 1 : 0)) % FLOWERS.length],
    );
  }
};

const bench = (into: Solids, u: number) => {
  const leg = { v: 1.78, z: 0.07, w: 0.05, d: 0.1, h: 0.1 };
  into.box({ ...leg, u: u + 0.06 }, LEGS);
  into.box({ ...leg, u: u + 0.5 }, LEGS);
  into.box({ u, v: 1.74, z: 0.21, w: 0.62, d: 0.04, h: 0.15 }, TIMBER);
  into.box({ u, v: 1.76, z: 0.17, w: 0.62, d: 0.16, h: 0.04 }, TIMBER);
};

// Threads of water that fall from one circle to a wider one below it.
interface Fall {
  readonly count: number;
  // How far round the first one is, in threads.
  readonly turn: number;
  readonly from: { readonly r: number; readonly z: number };
  readonly to: { readonly r: number; readonly z: number };
  readonly width: number;
}
const PIECES = 5;
const falls = (
  into: Solids,
  { count, turn, from, to, width }: Fall,
  side: "far" | "near",
) => {
  for (let i = 0; i < count; i++) {
    const angle = ((i + turn) / count) * Math.PI * 2;
    const [across, down] = [Math.cos(angle), Math.sin(angle)];
    if (across + down < 0 !== (side === "far")) continue;
    const at = (t: number): Spot => {
      const r = from.r + (to.r - from.r) * t;
      return [
        MIDDLE.u + across * r,
        MIDDLE.v + down * r,
        from.z + (to.z - from.z) * t * t,
      ];
    };
    for (let k = 0; k < PIECES; k++) {
      into.strand(at(k / PIECES), at((k + 1) / PIECES), width, SPRAY, WATER);
    }
  }
};

const LOWER_FALL: Fall = {
  count: 12,
  turn: 0.5,
  from: { r: 0.62, z: 0.98 },
  to: { r: 0.84, z: 0.28 },
  width: 0.034,
};
const UPPER_FALL: Fall = {
  count: 8,
  turn: 0,
  from: { r: 0.32, z: 1.5 },
  to: { r: 0.46, z: 1 },
  width: 0.028,
};

// Built from the bottom up and from the far side to the near one, which is
// the order its picture is painted in.
const fountain = (into: Solids) => {
  const ring = (
    r0: number,
    z0: number,
    r1: number,
    z1: number,
    hex: string,
    sides = 16,
  ) =>
    into.ring(
      MIDDLE,
      {
        from: { r: r0, z: z0 },
        to: { r: r1, z: z1 },
        sides,
        ...(hex === POOL || hex === SPRAY ? { material: WATER } : {}),
      },
      hex,
    );
  // A wide basin.
  ring(1.3, 0.08, 1.3, 0.34, STONE);
  ring(1.3, 0.34, 1.12, 0.34, PALE);
  ring(1.12, 0.34, 1.12, 0.26, DARK);
  ring(1.13, 0.27, 0, 0.27, POOL);
  // Two bowls on a stem.
  falls(into, LOWER_FALL, "far");
  ring(0.26, 0.2, 0.15, 0.75, STONE, 12);
  ring(0.15, 0.75, 0.62, 0.92, STONE);
  ring(0.62, 0.92, 0.62, 1, PALE);
  ring(0.62, 1, 0.54, 1, PALE);
  ring(0.54, 0.98, 0, 0.98, POOL);
  falls(into, UPPER_FALL, "far");
  ring(0.1, 0.95, 0.08, 1.35, STONE, 10);
  ring(0.08, 1.35, 0.32, 1.46, STONE, 12);
  ring(0.32, 1.46, 0.32, 1.52, PALE, 12);
  ring(0.32, 1.52, 0.26, 1.52, PALE, 12);
  ring(0.26, 1.5, 0, 1.5, POOL, 12);
  // The plume at the top.
  ring(0.07, 1.5, 0.03, 2, SPRAY, 8);
  ring(0.03, 2, 0, 2.08, SPRAY, 8);
  falls(into, UPPER_FALL, "near");
  falls(into, LOWER_FALL, "near");
};

const BENCHES = [1.2, 4.3, 11.2, 14.2];

const built = (add: (into: Solids) => void): MeshData => {
  const into = solids();
  add(into);
  return into.build();
};

// In three pieces, since the robot walks between them.
export const centralPark = () => ({
  back: built((into) => {
    plaza(into);
    hedge(into, -1, -1);
    hedge(into, 1, -1);
    BENCHES.forEach((u) => bench(into, u));
  }),
  fountain: built(fountain),
  front: built((into) => {
    hedge(into, -1, 1);
    hedge(into, 1, 1);
  }),
});
