import type { CSSProperties } from "react";
import { pointsAttr } from "@/lib/iso";
import type { BoxFaces, Face, Poly } from "./kit";

// A colour is always a theme token, named without its leading dashes
// ("harbour-wall"), so art can never hold a literal colour.
export type Token = string;

type Shade = Face | "flat";

const fillStyle = (fill: Token): CSSProperties =>
  ({ "--fill": `var(--${fill})` }) as CSSProperties;

const faceClass = (shade: Shade, className?: string) =>
  ["art-face", `face-${shade}`, className].filter(Boolean).join(" ");

// One filled, outlined shape. The face it belongs to picks its shading in
// CSS, so no drawing ever darkens a colour by hand.
export function Shape({
  points,
  d,
  fill,
  shade = "flat",
  className,
}: {
  readonly points?: Poly;
  readonly d?: string;
  readonly fill: Token;
  readonly shade?: Shade;
  readonly className?: string;
}) {
  const props = {
    className: faceClass(shade, className),
    style: fillStyle(fill),
  };

  return points ? (
    <polygon points={pointsAttr(points)} {...props} />
  ) : (
    <path d={d} {...props} />
  );
}

// A box's three visible faces, back to front.
export function Solid({
  faces,
  fill,
  top = fill,
}: {
  readonly faces: BoxFaces;
  readonly fill: Token;
  readonly top?: Token;
}) {
  return (
    <>
      <Shape points={faces.left} fill={fill} shade="left" />
      <Shape points={faces.right} fill={fill} shade="right" />
      <Shape points={faces.top} fill={top} shade="top" />
    </>
  );
}

// An unfilled stroke: tread edges, stripes, rigging, ropes.
export function Line({
  d,
  className,
}: {
  readonly d: string;
  readonly className?: string;
}) {
  return (
    <path d={d} className={["art-line", className].filter(Boolean).join(" ")} />
  );
}
