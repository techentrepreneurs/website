import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/hifi/builders";
import { isBuildPhase } from "@/lib/hifi/once";
import { siteOrigin } from "./metadata";
import { POLICY_EFFECTIVE } from "./privacy/effective";

// Pick up new companies and fresh updates without a redeploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed: MetadataRoute.Sitemap = [
    { url: siteOrigin },
    { url: `${siteOrigin}/directory` },
    { url: `${siteOrigin}/privacy`, lastModified: new Date(POLICY_EFFECTIVE) },
  ];

  try {
    // Latest update first, so lastmod tracks real changes.
    const projects = await getProjects();
    if (projects.length) fixed[1].lastModified = new Date(projects[0].latest);
    return [
      ...fixed,
      ...projects.map(({ slug, latest }) => ({ url: `${siteOrigin}/company/${slug}`, lastModified: new Date(latest) })),
    ];
  } catch (error) {
    // Same rule as the pages: never replace a good sitemap with a partial one at runtime.
    if (!isBuildPhase) throw error;
    console.error("Error generating sitemap:", error);
    return fixed;
  }
}
