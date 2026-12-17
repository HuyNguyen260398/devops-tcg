import type { ComponentType } from "react";
import type { District, DistrictId } from "@/data/districts";
import { CastleGround } from "./castle/Ground";
import { HarbourGround } from "./harbour/Ground";
import { MedinaGround } from "./medina/Ground";
import { QuayGround } from "./quay/Ground";
import { RelayGround } from "./relay/Ground";
import { VillageGround } from "./village/Ground";

// Ground features a district draws over its island and under its
// buildings: water, moats, canals.
export const DISTRICT_GROUND: Readonly<
  Partial<Record<DistrictId, ComponentType<{ district: District }>>>
> = {
  castle: CastleGround,
  harbour: HarbourGround,
  medina: MedinaGround,
  quay: QuayGround,
  relay: RelayGround,
  village: VillageGround,
};
