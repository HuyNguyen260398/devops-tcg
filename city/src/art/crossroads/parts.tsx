import type { ReactNode } from "react";

// Shared pieces of Crossroads. Its buildings come from four cultures, so they
// share only what other mixed streets do: shadows, ledges, rows of windows and
// round dials. This adds a thinner outline for small things.
export { dial, hands } from "../railway/parts";
export {
  Course,
  ledge,
  Openings,
  Shadow,
  strokes,
  windows,
} from "../watch/parts";

export const Fine = ({ children }: { readonly children: ReactNode }) => (
  <g className="detail crossroads-fine">{children}</g>
);
