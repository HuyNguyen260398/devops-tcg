import { conceptCards } from "@devops/concepts";
import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { QUARTERS } from "@/towns/aws/services";

// Emitted at build time as /sitemap.xml: every page of both cities. No
// dates: the export does not know when a card changed.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    ...conceptCards.map(({ id }) => `/b/${id}/`),
    "/aws/",
    ...QUARTERS.flatMap(({ services }) => services.map(({ id }) => `/${id}/`)),
  ].map((path) => ({ url: `${SITE}${path}` }));
}
