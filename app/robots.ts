import type { MetadataRoute } from "next";
import { noindex, siteOrigin } from "./metadata";

export default function robots(): MetadataRoute.Robots {
  // Preview hosts stay crawlable so search engines see their noindex tags and drop them.
  if (noindex) return { rules: { userAgent: "*", allow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}
