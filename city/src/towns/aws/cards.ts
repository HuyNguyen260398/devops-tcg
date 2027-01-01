import type { ConceptCardData } from "@devops/concepts";

// What a service's card says. The texts are in cards.json, one card a line in
// walking order, and only the build, the pages and the tests read that file
// whole: a visitor gets a quarter's at a time (scripts/cards.mjs).

export interface ServiceText extends Pick<
  ConceptCardData,
  "definition" | "keywords" | "components"
> {
  readonly id: string;
  // In full, as in "Amazon Simple Storage Service (S3)".
  readonly name: string;
  readonly howItWorks: readonly {
    readonly step: number;
    readonly title: string;
    readonly description: string;
  }[];
  // Amazon's own page for it.
  readonly url: string;
  readonly status?: "preview" | "ending";
  // The last day of a service that is ending, as in "2027-03-31".
  readonly ends?: string;
}

// The quarters whose cards have been checked against Amazon's own pages.
export const CHECKED: ReadonlySet<string> = new Set([
  "security-identity-and-compliance",
  "management-and-governance",
  "cloud-financial-management",
  "developer-tools",
  "application-integration",
  "containers",
  "compute",
  "storage",
  "databases",
  "networking-and-content-delivery",
  "analytics",
  "machine-learning-and-ai",
  "front-end-web-and-mobile",
  "business-applications",
  "end-user-computing",
  "customer-enablement",
  "migration-and-transfer",
  "media-services",
  "game-tech",
  "internet-of-things",
  "satellite",
  "quantum-technologies",
  "blockchain",
]);

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

// The line on the card of a service that is not simply available.
export const noteFor = (
  {
    closed,
    status,
    ends,
  }: { readonly closed: boolean } & Pick<ServiceText, "status" | "ends">,
  today: Date,
): string | undefined => {
  const shut = closed ? "No longer open to new customers." : undefined;
  if (!ends) return shut ?? (status === "preview" ? "In preview." : undefined);
  const [year, month, day] = ends.split("-").map(Number);
  // The visitor's own calendar decides, to the end of the last day.
  const over = today >= new Date(year, month - 1, day + 1);
  const end = `${over ? "Ended" : "Ends"} on ${MONTHS[month - 1]} ${day}, ${year}.`;
  return shut ? `${shut} ${end}` : end;
};
