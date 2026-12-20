// The concept content both apps read: the 58 cards, their type, and the
// search that filters them. Shared as TypeScript source, so each Next app
// compiles it with its own toolchain (see `transpilePackages`).
export type {
  ConceptCardData,
  ConceptComponentData,
  HowItWorksStep,
} from "./types";
export { conceptCards } from "./conceptCards";
export {
  EMPTY_FILTER,
  cardTypes,
  filterCards,
  type CardFilter,
} from "./filterCards";
