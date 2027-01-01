import type { MeshData } from "@/scene/modelFormat";
import { data } from "./quarters/data";
import { first } from "./quarters/first";
import { last } from "./quarters/last";
import { rest } from "./quarters/rest";
import { tools } from "./quarters/tools";
import { plot, type Own } from "./quarters/kit";

// The buildings of the second city's checked quarters (towns/aws/kinds.ts):
// for each quarter its landmark and up to three more, on a plot of 2x2 tiles from
// its top corner. The 3D and the drawn city are both made from them. Pieces go
// in from back to front, the order the drawn ones are painted in.

const QUARTERS_OWN: Readonly<Record<string, Own>> = {
  ...first,
  ...tools,
  ...data,
  ...rest,
  ...last,
};

// By quarter, then by kind.
export const quarterMeshes = (): Readonly<
  Record<string, readonly MeshData[]>
> =>
  Object.fromEntries(
    Object.entries(QUARTERS_OWN).map(([quarter, four]) => [
      quarter,
      four.map((draw) => {
        const on = plot();
        draw(on);
        return on.build();
      }),
    ]),
  );
