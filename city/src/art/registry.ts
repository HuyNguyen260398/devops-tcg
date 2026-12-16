import { GREY_ART } from "./GreyArt";
import type { ArtEntry } from "./types";

// Drawn art by concept id. A concept with no entry is still a grey block,
// so each district's art can land on its own while the rest stay grey.
export const BUILDING_ART: Readonly<Partial<Record<string, ArtEntry>>> = {};

export const artFor = (id: string): ArtEntry => BUILDING_ART[id] ?? GREY_ART;
