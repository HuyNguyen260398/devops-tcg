import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Emitted at build time as /robots.txt. The pages that are not to be listed
// say so themselves (app/aws/[id]/page.tsx), which a crawler has to read.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
