import type { DesertBehind, DesertInFront } from "@/art/town/Outskirts";
import type {
  PanelBody,
  PanelHeader,
  PanelTour,
  ReadMore,
} from "@/components/BuildingPanel";
import type { BuildingButton } from "@/components/BuildingShell";
import type { BuildingList, devopsListing } from "@/components/Directory";
import type { matchRank } from "@/lib/directory";
import type { DevopsGround, devops, devopsDrawing, inSlots } from "./devops";
import type { boundsOf, slotAmong, townOf } from "./town";

// What the second city's code borrows from the first load. It could import
// each of these itself, but the bundler cannot merge a module that another
// chunk imports, and that would cost every visitor a kilobyte. So the page
// lends them here (components/useTowns.ts), before any of that code is loaded.

export interface Lent {
  readonly devops: typeof devops;
  readonly devopsDrawing: typeof devopsDrawing;
  readonly DevopsGround: typeof DevopsGround;
  readonly DesertBehind: typeof DesertBehind;
  readonly DesertInFront: typeof DesertInFront;
  readonly BuildingButton: typeof BuildingButton;
  readonly BuildingList: typeof BuildingList;
  readonly devopsListing: typeof devopsListing;
  readonly PanelBody: typeof PanelBody;
  readonly ReadMore: typeof ReadMore;
  readonly PanelHeader: typeof PanelHeader;
  readonly PanelTour: typeof PanelTour;
  readonly matchRank: typeof matchRank;
  readonly boundsOf: typeof boundsOf;
  readonly inSlots: typeof inSlots;
  readonly slotAmong: typeof slotAmong;
  readonly townOf: typeof townOf;
}

export const lent = {} as Lent;
