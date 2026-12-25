import type { Metadata } from "next";
import { pageMetadata } from "../metadata";
import { JoinCta } from "@/components/hifi/JoinCta";
import { companyLogo } from "../profile-images";
import { SiteHeader } from "@/components/hifi/SiteHeader";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import inner from "@/app/inner.module.css";
import { DirectoryList } from "./DirectoryList";
import { connectDB } from "@/lib/db";
import { CompanyMetadata } from "@/lib/models/CompanyMetadata";
import { safeWebsite } from "@/lib/hifi/siteCheck";
import mongoose from "mongoose";
import { longToNumber } from "@/lib/utils";
import { isBuildPhase } from "@/lib/companies";

export const metadata: Metadata = pageMetadata({
  path: "/directory",
  title: "Company Directory | Tech Startups",
  description:
    "Startups that have built in public in the Tech Startups Discord: see what each team makes and read their updates.",
});

// Revalidate every 1 hour (3600 seconds)
export const revalidate = 3600;

interface Company {
  id: string;
  name: string;
  description: string;
  website_url: string;
  /** The month of the latest update, such as "Dec 2026". */
  last_update: string | null;
  /** The builder's channel is open on the server today. */
  active: boolean;
}

async function getCompanies(): Promise<Company[]> {
  try {
    await connectDB();

    // Get all companies with website URLs
    const companies = await CompanyMetadata.find({
      website_url: { $ne: "" }, // Only include companies with a website URL
    })
      .lean()
      .exec();

    const db = mongoose.connection.db!;
    const [updates, open] = await Promise.all([
      db.collection("company_updates").aggregate<{ _id: unknown; at: Date }>([
        { $match: { deleted_at: null } },
        { $group: { _id: "$original_channel_id", at: { $max: "$created_at" } } },
      ]).toArray(),
      db.collection("company_channels")
        .find({ is_retired: { $ne: true } }, { projection: { channel_id: 1 } }).toArray(),
    ]);
    const latest = new Map(updates.map((row) => [longToNumber(row._id), new Date(row.at)]));
    const live = new Set(open.map((channel) => longToNumber(channel.channel_id)));

    // Open channels first, then the most recent update.
    return companies
      .map((company) => {
        const channel = longToNumber(company.channel_id);
        return { company, at: latest.get(channel), active: live.has(channel) };
      })
      .sort((a, b) => Number(b.active) - Number(a.active) || (b.at?.getTime() ?? 0) - (a.at?.getTime() ?? 0))
      .map(({ company, at, active }) => ({
        id: company._id.toString(),
        name: company.name,
        description: company.description,
        website_url: company.website_url,
        last_update: at?.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) ?? null,
        active,
      }));
  } catch (error) {
    // At build an empty list beats a failed deploy. At runtime throw, so a
    // revalidation keeps the last good directory instead of caching an empty one.
    if (!isBuildPhase) throw error;
    console.error("Error fetching companies:", error);
    return [];
  }
}

export default async function DirectoryPage() {
  const companies = await getCompanies();
  const entries = await Promise.all(
    companies.map(async (company) => {
      const website = await safeWebsite(company.website_url);
      return { ...company, website_url: website, logo: website ? await companyLogo(website) : null };
    })
  );

  return (
    <div className={inner.page}>
      <a className={inner.skip} href="#main">Skip to content</a>
      <div className={inner.nav}><SiteHeader /></div>
      <main id="main" tabIndex={-1} className={inner.main}>
        <DirectoryList companies={entries} />
      </main>
      <JoinCta />
      <SiteFooter />
    </div>
  );
}
