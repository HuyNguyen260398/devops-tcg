import { conceptCards } from "@devops/concepts";
import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { CHECKED } from "@/towns/aws/cards";
import { QUARTERS } from "@/towns/aws/services";

// Emitted at build time as /sitemap.xml: every page but the services' whose
// text is not checked yet. No dates: the export does not know when a card
// changed.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    ...conceptCards.map(({ id }) => `/b/${id}/`),
    "/aws/",
    ...QUARTERS.filter(({ id }) => CHECKED.has(id)).flatMap(({ services }) =>
      services.map(({ id }) => `/${id}/`),
    ),
  ].map((path) => ({ url: `${SITE}${path}` }));
}
