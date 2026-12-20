import type { WorldBuilding } from "@/lib/world";
import {
  box,
  cylinder,
  opening,
  plotFrame,
  polysIn,
  riseOf,
  type Block,
  type Frame,
} from "../kit";
import { Line, Shape, Solid } from "../KitShapes";
import type { ArtEntry, ArtProps } from "../types";
import {
  Banner,
  banner,
  Doorway,
  doorway,
  house,
  HouseParts,
  Shadow,
} from "./parts";

// The checkpoint house, in three wings that share one design and one
// barrier: OIDC is the identity wing, where travellers show who they are
// (a signboard of faces); SAML is the assertion wing, where sealed scrolls
// vouching for them are read (a rack of scrolls); SSO is the single-pass
// wing, one gate that lets a traveller through every door beyond it.
type Wing = "identity" | "assertion" | "single";

const HALL: Block = { u: 0.15, v: 0.3, w: 1.7, d: 1.05, h: 0.78 };
const CLOTH: Record<Wing, string> = {
  identity: "castle-indigo",
  assertion: "castle-vermilion",
  single: "castle-gold",
};

const geometry = (frame: Frame, wing: Wing) => {
  const barrierZ = 0.42;
  const bar = (() => {
    const a = box(frame, {
      u: 0.2,
      v: 1.6,
      z: barrierZ,
      w: 1.25,
      d: 0,
      h: 0,
    }).top;
    return `M ${a[0].x} ${a[0].y} L ${a[1].x} ${a[1].y}`;
  })();
  return {
    shadow: box(frame, { ...HALL, h: 0 }).top,
    hall: house(frame, HALL, { rise: 0.4 }),
    door: doorway(
      frame,
      HALL,
      "left",
      wing === "single" ? 0.55 : 0.75,
      wing === "single" ? 0.6 : 0.3,
    ),
    windows: [0.15, 1.3].map((at) =>
      opening(frame, HALL, "left", {
        at,
        width: 0.22,
        bottom: 0.32,
        height: 0.2,
      }),
    ),
    // The barrier the traveller waits at, across the front.
    posts: [0.15, 1.45].map((u) =>
      box(frame, { u, v: 1.58, w: 0.06, d: 0.06, h: 0.48 }),
    ),
    bar,
    flag: banner(frame, { u: 1.72, v: 1.72, h: 1.2 }),
    board:
      wing === "identity"
        ? opening(frame, HALL, "right", {
            at: 0.3,
            width: 0.45,
            bottom: 0.3,
            height: 0.3,
          })
        : undefined,
    faces:
      wing === "identity"
        ? [0.38, 0.55].map((at) =>
            opening(frame, HALL, "right", {
              at,
              width: 0.1,
              bottom: 0.38,
              height: 0.14,
            }),
          )
        : [],
    scrolls:
      wing === "assertion"
        ? [0.25, 0.45, 0.65].map((u) =>
            cylinder(frame, { u, v: 1.45, z: 0, r: 0.06, h: 0.3 }),
          )
        : [],
  };
};

const entry = (wing: Wing): ArtEntry => {
  function CheckpointWing({ building }: ArtProps) {
    const g = geometry(plotFrame(building), wing);

    return (
      <>
        <Shadow points={g.shadow} />
        <g className="building-body">
          <HouseParts part={g.hall} />
          <Doorway part={g.door} cloth={CLOTH[wing]} />
          {g.board && <Shape d={g.board} fill="castle-timber" shade="right" />}
          {g.scrolls.map(({ body, top }) => (
            <g key={body}>
              <Shape d={body} fill="castle-plaster" shade="right" />
              <Shape d={top} fill="castle-vermilion" shade="top" />
            </g>
          ))}
          {g.posts.map((faces, i) => (
            <Solid key={i} faces={faces} fill="castle-timber" />
          ))}
          <Banner part={g.flag} cloth={CLOTH[wing]} />
          <g className="detail">
            <Line d={g.bar} />
            {g.windows.map((d) => (
              <Shape key={d} d={d} fill="castle-timber" />
            ))}
            {g.faces.map((d) => (
              <Shape key={d} d={d} fill="castle-plaster" />
            ))}
          </g>
        </g>
      </>
    );
  }

  return {
    Art: CheckpointWing,
    top: (building: WorldBuilding) => {
      const frame = plotFrame(building);
      return riseOf(frame, polysIn(geometry(frame, wing)));
    },
  };
};

export const IDENTITY_WING = entry("identity");
export const ASSERTION_WING = entry("assertion");
export const SINGLE_PASS_WING = entry("single");
