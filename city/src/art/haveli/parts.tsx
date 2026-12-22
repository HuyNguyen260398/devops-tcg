import { pointsAttr, type ScreenPoint } from "@/lib/iso";
import {
  box,
  cylinder,
  dome,
  opening,
  type Block,
  type Face,
  type Frame,
  type Poly,
} from "../kit";
import { Shape, Solid } from "../KitShapes";

// Shared pieces of Haveli Row, a Rajasthani merchant street: pink sandstone
// under pale lime bands, little domed kiosks on the roofs and scalloped
// openings behind carved balconies.

export const Shadow = ({ points }: { readonly points: Poly }) => (
  <polygon className="building-shadow" points={pointsAttr(points)} />
);

export const lineTo = (a: ScreenPoint, b: ScreenPoint) =>
  `M ${a.x} ${a.y} L ${b.x} ${b.y}`;

// The pale ledge that crowns a wall, a little wider than the wall itself.
export const ledge = (
  frame: Frame,
  block: Block,
  { out = 0.05, h = 0.08 }: { out?: number; h?: number } = {},
) =>
  box(frame, {
    u: block.u - out,
    v: block.v - out,
    z: (block.z ?? 0) + block.h,
    w: block.w + out * 2,
    d: block.d + out * 2,
    h,
  });

// A chhatri: a small dome on four thin posts, standing on a roof. The
// opening between the posts is seen through, so it is drawn as posts only.
export const chhatri = (
  frame: Frame,
  {
    u,
    v,
    z = 0,
    w,
    h,
  }: { u: number; v: number; z?: number; w: number; h: number },
) => {
  const post = w * 0.16;
  const far = w - post;
  const at = (du: number, dv: number) =>
    box(frame, { u: u + du, v: v + dv, z, w: post, d: post, h });
  return {
    // Back to front.
    posts: [at(0, 0), at(far, 0), at(0, far), at(far, far)],
    slab: box(frame, {
      u: u - 0.04,
      v: v - 0.04,
      z: z + h,
      w: w + 0.08,
      d: w + 0.08,
      h: 0.05,
    }),
    dome: dome(frame, {
      u: u + w / 2,
      v: v + w / 2,
      z: z + h + 0.05,
      r: w * 0.44,
      rise: w * 0.95,
      point: 0.7,
    }),
    finial: cylinder(frame, {
      u: u + w / 2,
      v: v + w / 2,
      z: z + h + 0.05 + w * 0.85,
      r: 0.022,
      h: 0.14,
    }),
  };
};

export function ChhatriParts({
  part,
  fill = "haveli-lime",
}: {
  readonly part: ReturnType<typeof chhatri>;
  readonly fill?: string;
}) {
  return (
    <>
      {part.posts.map((faces, i) => (
        <Solid key={i} faces={faces} fill="haveli-lime" />
      ))}
      <Solid faces={part.slab} fill="haveli-lime" />
      <Shape d={part.finial.body} fill="haveli-brass" shade="left" />
      <Shape d={part.dome} fill={fill} shade="top" />
    </>
  );
}

// A jharokha: a carved balcony box standing off a wall, with an arched
// window in its face. `at` is measured along the wall it hangs on.
export const jharokha = (
  frame: Frame,
  wall: Block,
  face: Exclude<Face, "top">,
  { at, up, width = 0.3 }: { at: number; up: number; width?: number },
) => {
  const deep = 0.1;
  const z = (wall.z ?? 0) + up;
  const block: Block =
    face === "left"
      ? { u: wall.u + at, v: wall.v + wall.d, z, w: width, d: deep, h: 0.38 }
      : { u: wall.u + wall.w, v: wall.v + at, z, w: deep, d: width, h: 0.38 };
  return {
    face,
    body: box(frame, block),
    window: opening(
      frame,
      block,
      face,
      { at: width * 0.2, width: width * 0.6, bottom: 0.1, height: 0.13 },
      { arch: true },
    ),
    hood: ledge(frame, block, { out: 0, h: 0.06 }),
  };
};

export function JharokhaParts({
  part,
}: {
  readonly part: ReturnType<typeof jharokha>;
}) {
  return (
    <>
      <Solid faces={part.body} fill="haveli-lime" />
      <Shape d={part.window} fill="haveli-shade" shade={part.face} />
      <Solid faces={part.hood} fill="haveli-rose" />
    </>
  );
}
