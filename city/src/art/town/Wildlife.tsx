import { createContext, useContext, type ReactNode } from "react";
import type { ScreenPoint, TilePoint } from "@/lib/iso";
import { lift, randomFrom } from "@/lib/outskirts";
import type { Habitat } from "@/lib/wildlife";
import { recorder } from "../record";

// The desert's wildlife habitats. Each is a little scene drawn in screen
// space at its tiles, its pieces sorted back to front.

// A recording needs every digit: they say where the point is in 3D.
const round = (n: number) => (recorder ? n : Math.round(n * 10) / 10);

interface Piece {
  readonly y: number;
  readonly node: ReactNode;
}

const at = (h: Habitat, dc: number, dr: number): TilePoint => ({
  col: h.centre.col + dc,
  row: h.centre.row + dr,
});

const place = (p: ScreenPoint) => `translate(${round(p.x)} ${round(p.y)})`;

// Animals and plants are drawn at twice their path's size, and some of them
// facing left. Their coordinates are multiplied out here: one `scale` or skew
// anywhere on the map, or a hawk on an `animateMotion`, makes the browser paint
// the whole city again on every step of a pan. A plain `translate` does not.
const SCALE = 2;
const Flipped = createContext(false);
const useScaleX = () => (useContext(Flipped) ? -SCALE : SCALE);

// Takes the absolute M, L, H, V, C, Q and Z that the drawings are made of.
export const scaled = (d: string, sx: number, sy: number): string =>
  d.replace(/([MLHVCQZ])([^MLHVCQZ]*)/g, (_, command: string, rest: string) => {
    const numbers = rest.match(/-?[\d.]+/g) ?? [];
    const by = (i: number) =>
      command === "H" ? sx : command === "V" ? sy : i % 2 ? sy : sx;
    return command + numbers.map((n, i) => round(Number(n) * by(i))).join(" ");
  });

function Path({ className, d }: { className?: string; d: string }) {
  return <path className={className} d={scaled(d, useScaleX(), SCALE)} />;
}

interface Oval {
  readonly className?: string;
  readonly cx: string;
  readonly cy: string;
}

function Ellipse({
  cx,
  cy,
  rx,
  ry,
  className,
}: Oval & { readonly rx: string; readonly ry: string }) {
  return (
    <ellipse
      className={className}
      cx={round(Number(cx) * useScaleX())}
      cy={round(Number(cy) * SCALE)}
      rx={round(Number(rx) * SCALE)}
      ry={round(Number(ry) * SCALE)}
    />
  );
}

function Circle({ cx, cy, r, className }: Oval & { readonly r: string }) {
  return (
    <circle
      className={className}
      cx={round(Number(cx) * useScaleX())}
      cy={round(Number(cy) * SCALE)}
      r={round(Number(r) * SCALE)}
    />
  );
}

// A blob on the ground round a tile, as a path, in screen space.
const groundBlob = (
  h: Habitat,
  rc: number,
  rr: number,
  seed: number,
  points = 12,
) => {
  const random = randomFrom(seed);
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const k = 0.85 + random() * 0.3;
    return lift(at(h, Math.cos(a) * rc * k, Math.sin(a) * rr * k), 0);
  });
  // A smooth closed curve through the points.
  const mid = (a: ScreenPoint, b: ScreenPoint) => ({
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  });
  const start = mid(pts[pts.length - 1], pts[0]);
  return (
    `M${round(start.x)} ${round(start.y)}` +
    pts
      .map((p, i) => {
        const m = mid(p, pts[(i + 1) % pts.length]);
        return `Q${round(p.x)} ${round(p.y)} ${round(m.x)} ${round(m.y)}`;
      })
      .join("") +
    "Z"
  );
};

// --- Animals, drawn facing right with their feet at the origin. ---

function Pronghorn({ drinking = false }: { drinking?: boolean }) {
  return (
    <g className="critter pronghorn">
      <Path className="critter-leg" d="M-5 -6V0M-2.5 -6V0M3.5 -6V0M6 -6V0" />
      <Ellipse cx="0" cy="-8.5" rx="7.5" ry="3.6" />
      <Path className="critter-belly" d="M-5 -6.2Q0 -4.4 5 -6.2" />
      {drinking ? (
        <Path d="M4 -10.6L7 -10.2L11 -3.8L13.2 -2.8L12.8 -1.2L9.8 -2.2L5.2 -7Z" />
      ) : (
        <Path d="M4.5 -10.5L7.5 -16.5L11.5 -16.8L11.6 -15L8.6 -14.2L7 -9.5Z" />
      )}
      {drinking ? (
        <Path
          className="critter-leg"
          d="M10.6 -3.6L12.4 -6.4M11.4 -3.4L13.8 -5.4"
        />
      ) : (
        <Path
          className="critter-leg"
          d="M8 -16.6L7.6 -20M9.2 -16.8L9.4 -20.2"
        />
      )}
    </g>
  );
}

function PrairieDog({ up = true }: { up?: boolean }) {
  return up ? (
    <g className="critter prairie-dog">
      <Path d="M-2.6 0C-3.2 -4.5 -2.6 -7.8 0 -8.6C2.6 -7.8 3.2 -4.5 2.6 0Z" />
      <Ellipse cx="0.5" cy="-9.8" rx="2.5" ry="2" />
      <Path className="critter-leg" d="M0.6 -6.2L2.4 -5.4" />
      <Circle className="critter-eye" cx="1.6" cy="-10.2" r="0.45" />
    </g>
  ) : (
    <g className="critter prairie-dog">
      <Path d="M-3.5 0C-3.5 -2.8 0 -3.6 2.8 -2.8C4.6 -2.2 4.4 0 3.4 0Z" />
    </g>
  );
}

function CoyoteSitting() {
  return (
    <g className="critter coyote">
      <Path
        className="critter-tail"
        d="M-4.5 -0.6C-7.5 -0.2 -9.5 -1 -10.5 -2.6"
      />
      <Path d="M-5 0C-6 -4.4 -3 -9 0 -10.2C2.2 -10.6 2.8 -7 2.2 -4C2 -2 3 0 3 0Z" />
      <Path d="M-0.4 -9.6L0.6 -14L4.6 -17.4L5.4 -16L2.6 -12.6L2.2 -9.8Z" />
      <Path d="M0.6 -14L-0.6 -16.8L1.6 -14.8Z" />
      <Path className="critter-leg" d="M1.6 -6V0M0 -5.6V0" />
    </g>
  );
}

function CoyoteLying() {
  return (
    <g className="critter coyote">
      <Path className="critter-tail" d="M-6.5 -1.4C-9 -1 -10.5 -0.4 -11.5 0" />
      <Ellipse cx="0" cy="-2.6" rx="7" ry="2.7" />
      <Path d="M5 -3.4C6 -6.2 9 -6.6 10 -5L12.8 -3.6L12.4 -2.2L9.2 -2.4Z" />
      <Path d="M6.8 -5.8L6.8 -8.4L8.6 -6.2Z" />
    </g>
  );
}

function Hawk() {
  return (
    <path
      className="hawk"
      d="M-7 -1Q-3.5 -4 0 0Q3.5 -4 7 -1Q3.5 -2.4 0 1.6Q-3.5 -2.4 -7 -1Z"
    />
  );
}

// --- Plants. ---

function Saguaro({ h, arms }: { h: number; arms: number }) {
  const d =
    `M0 0V${-h}` +
    (arms > 0 ? `M0 ${round(-h * 0.42)}H-4.5V${round(-h * 0.72)}` : "") +
    (arms > 1 ? `M0 ${round(-h * 0.55)}H4V${round(-h * 0.84)}` : "");
  return (
    <g className="saguaro">
      <Path className="saguaro-outline" d={d} />
      <Path className="saguaro-fill" d={d} />
    </g>
  );
}

function Palm({ h, lean }: { h: number; lean: number }) {
  const top = { x: lean, y: -h };
  const trunk = `M0 0Q${round(lean * 0.2)} ${round(-h * 0.6)} ${round(top.x)} ${round(top.y)}`;
  const frond = (a: number) => {
    const dx = Math.cos(a) * 9;
    const dy = Math.sin(a) * 4.5;
    const tip = { x: top.x + dx, y: top.y + dy + 3 };
    const ctl = { x: top.x + dx * 0.5, y: top.y + dy * 0.5 - 3 };
    return `M${round(top.x)} ${round(top.y)}Q${round(ctl.x)} ${round(ctl.y - 1.6)} ${round(tip.x)} ${round(tip.y)}Q${round(ctl.x)} ${round(ctl.y + 1.6)} ${round(top.x)} ${round(top.y)}Z`;
  };
  return (
    <g className="palm">
      <Path className="palm-trunk-outline" d={trunk} />
      <Path className="palm-trunk" d={trunk} />
      <Path
        className="palm-frond"
        d={[0.2, 1.1, 2.0, 2.9, 3.8, 4.7, 5.6].map(frond).join("")}
      />
    </g>
  );
}

function Reeds() {
  return (
    <Path
      className="reeds"
      d="M-2 0Q-2.3 -3 -3.3 -5M0 0V-6M2 0Q2.4 -3.3 3.6 -5M1 0Q1.2 -2.6 1.6 -4"
    />
  );
}

// --- The habitats. ---

const sorted = (pieces: Piece[]) =>
  pieces.sort((a, b) => a.y - b.y).map(({ node }, i) => <g key={i}>{node}</g>);

const piece = (
  h: Habitat,
  dc: number,
  dr: number,
  node: ReactNode,
  flip = false,
): Piece => {
  const p = lift(at(h, dc, dr), 0);
  return {
    y: p.y,
    node: (
      <g transform={place(p)}>
        <Flipped.Provider value={flip}>{node}</Flipped.Provider>
      </g>
    ),
  };
};

function Oasis({ h }: { h: Habitat }) {
  return (
    <g className="habitat" data-habitat={h.kind}>
      <path className="oasis-grass" d={groundBlob(h, 3.6, 3, 11)} />
      <path className="oasis-water" d={groundBlob(h, 2.2, 1.7, 12, 10)} />
      {sorted([
        piece(h, -2.3, -1.4, <Palm h={32} lean={-4} />),
        piece(h, -1.6, -2.4, <Palm h={26} lean={3} />),
        piece(h, 2.6, -1.8, <Palm h={29} lean={5} />),
        piece(h, -2.6, 0.6, <Reeds />),
        piece(h, 1.8, 2.0, <Reeds />),
        piece(h, 2.5, 0.2, <Reeds />),
        piece(h, 0.6, 2.4, <Pronghorn drinking />, true),
        piece(h, 2.9, 1.7, <Pronghorn />, true),
        piece(h, -1.2, 2.6, <Pronghorn drinking />),
      ])}
    </g>
  );
}

function PrairieTown({ h }: { h: Habitat }) {
  const random = randomFrom(77);
  const mounds = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + random() * 0.5;
    const r = 0.8 + random() * 2.2;
    return { dc: Math.cos(a) * r, dr: Math.sin(a) * r, up: random() };
  });
  return (
    <g className="habitat" data-habitat={h.kind}>
      <path className="prairie-ground" d={groundBlob(h, 3.4, 3.2, 21)} />
      {sorted(
        mounds.map(({ dc, dr, up }) =>
          piece(
            h,
            dc,
            dr,
            <>
              <Ellipse className="burrow" cx="0" cy="0" rx="5" ry="2.3" />
              <Ellipse
                className="burrow-hole"
                cx="0"
                cy="-0.6"
                rx="2"
                ry="0.9"
              />
              {up < 0.6 ? (
                <g transform="translate(0 -1.2)">
                  <PrairieDog up={up < 0.4} />
                </g>
              ) : null}
            </>,
            up > 0.3,
          ),
        ),
      )}
    </g>
  );
}

// Once round an oval, as the points of a `translate`.
const circuit = (x: number, y: number, rx: number, ry: number, turn: 1 | -1) =>
  Array.from({ length: 33 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2 * turn;
    return `${round(x + Math.cos(a) * rx)} ${round(y + Math.sin(a) * ry)}`;
  }).join(";");

// The two hawks that circle over the saguaros. The 3D city leaves them out,
// so the map draws them over it.
export function Hawks({ h, moving }: { h: Habitat; moving: boolean }) {
  const sky = lift(at(h, 0, 0), 4);
  return (
    <g transform={`translate(${round(sky.x)} ${round(sky.y)})`}>
      <g className="hawk-flight">
        <Hawk />
        {moving ? (
          <animateTransform
            attributeName="transform"
            type="translate"
            calcMode="paced"
            dur="16s"
            repeatCount="indefinite"
            values={circuit(0, 0, 60, 30, 1)}
          />
        ) : null}
      </g>
      <g className="hawk-flight">
        <Hawk />
        {moving ? (
          <animateTransform
            attributeName="transform"
            type="translate"
            calcMode="paced"
            dur="22s"
            repeatCount="indefinite"
            values={circuit(5, -20, 45, 22, -1)}
          />
        ) : null}
      </g>
    </g>
  );
}

function SaguaroStand({ h, moving }: { h: Habitat; moving: boolean }) {
  const nest = lift(at(h, 0.4, -0.6), 2.1);
  return (
    <g className="habitat" data-habitat={h.kind}>
      {sorted([
        piece(h, 0.4, -0.6, <Saguaro h={32} arms={2} />),
        piece(h, -2.4, 0.4, <Saguaro h={21} arms={1} />),
        piece(h, 2.4, 1.2, <Saguaro h={24} arms={2} />),
        piece(h, -0.8, 2.6, <Saguaro h={15} arms={1} />),
        piece(h, 3.0, -2.2, <Saguaro h={17} arms={0} />),
        piece(h, -3.0, -1.8, <Saguaro h={11} arms={0} />),
        piece(
          h,
          1.2,
          1.0,
          <Ellipse className="desert-rock" cx="0" cy="-1.2" rx="3.4" ry="2" />,
        ),
      ])}
      <g transform={place(nest)}>
        <Ellipse className="nest" cx="0" cy="0" rx="4" ry="1.7" />
      </g>
      <Hawks h={h} moving={moving} />
    </g>
  );
}

function Den({ h }: { h: Habitat }) {
  return (
    <g className="habitat" data-habitat={h.kind}>
      <path className="den-ground" d={groundBlob(h, 2.8, 2.4, 31)} />
      {sorted([
        piece(
          h,
          -0.6,
          -0.8,
          <>
            <Path
              className="den-rock"
              d="M-16 0C-16 -8 -9 -15 0 -15C9 -15 15 -8 16 0Z"
            />
            <Path
              className="den-rock"
              d="M4 -12C4 -17 8 -20 12 -20C16 -20 19 -16 18 -9C16 -10 10 -11 4 -12Z"
            />
            <Path className="burrow-hole" d="M-3 0C-3 -3.2 3 -3.2 3 0Z" />
          </>,
        ),
        piece(
          h,
          1.6,
          -1.4,
          <Ellipse className="desert-rock" cx="0" cy="-2" rx="5" ry="3" />,
        ),
        piece(
          h,
          -1.8,
          0.4,
          <Ellipse className="desert-rock" cx="0" cy="-1.4" rx="3.4" ry="2" />,
        ),
        piece(h, 0.6, 1.0, <CoyoteSitting />),
        piece(h, 1.9, 0.6, <CoyoteLying />, true),
        piece(h, -0.6, 1.8, <CoyoteLying />),
      ])}
    </g>
  );
}

export function HabitatArt({ h, moving }: { h: Habitat; moving: boolean }) {
  switch (h.kind) {
    case "oasis":
      return <Oasis h={h} />;
    case "prairie":
      return <PrairieTown h={h} />;
    case "saguaro":
      return <SaguaroStand h={h} moving={moving} />;
    case "den":
      return <Den h={h} />;
  }
}
