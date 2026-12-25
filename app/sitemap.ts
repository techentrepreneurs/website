import type { MetadataRoute } from "next";
import mongoose from "mongoose";
import { allCompanies, isBuildPhase } from "@/lib/companies";
import { createSlug, longToNumber } from "@/lib/utils";
import { siteOrigin } from "./metadata";

// Pick up new companies and fresh updates without a redeploy.
export const revalidate = 3600;

/** Latest update per company channel, so lastmod tracks real changes. */
async function latestUpdates() {
  const rows = await mongoose.connection.db!
    .collection("company_updates")
    .aggregate<{ _id: unknown; at: Date }>([
      { $match: { deleted_at: null } },
      { $group: { _id: "$original_channel_id", at: { $max: "$created_at" } } },
    ])
    .toArray();
  return new Map(rows.map((row) => [longToNumber(row._id), new Date(row.at)]));
}

const later = (...dates: (Date | undefined)[]) =>
  dates.filter((d): d is Date => d instanceof Date && !isNaN(+d)).sort((a, b) => +b - +a)[0];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed: MetadataRoute.Sitemap = [
    { url: siteOrigin },
    { url: `${siteOrigin}/directory` },
    { url: `${siteOrigin}/privacy`, lastModified: new Date("2026-08-31") },
  ];

  try {
    const companies = await allCompanies();
    const updated = await latestUpdates();
    const seen = new Set<string>();
    const pages: MetadataRoute.Sitemap = [];
    for (const company of companies) {
      const slug = createSlug(company.name);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      pages.push({
        url: `${siteOrigin}/company/${slug}`,
        lastModified: later(updated.get(longToNumber(company.channel_id)), company.last_updated),
      });
    }
    fixed[1].lastModified = later(...pages.map((page) => page.lastModified as Date | undefined));
    return [...fixed, ...pages];
  } catch (error) {
    // Same rule as the pages: never replace a good sitemap with a partial one at runtime.
    if (!isBuildPhase) throw error;
    console.error("Error generating sitemap:", error);
    return fixed;
  }
}
