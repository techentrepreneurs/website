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
import { ChannelSubscription } from "@/lib/models/ChannelSubscription";
import { longToNumber } from "@/lib/utils";
import { isBuildPhase } from "@/lib/companies";

export const metadata: Metadata = pageMetadata({
  path: "/directory",
  title: "Company Directory | Tech Startups",
  description:
    "Explore the startups built by Tech Startups members: see what each team makes, read their latest build-in-public updates and visit their sites.",
});

// Revalidate every 1 hour (3600 seconds)
export const revalidate = 3600;

interface Company {
  id: string;
  name: string;
  description: string;
  website_url: string;
  subscriber_count: number;
  rank: number;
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

    // Get subscriber counts for all channels
    const subscriberCounts = await ChannelSubscription.aggregate([
      {
        $match: { subscribed: true }, // Only count active subscriptions
      },
      {
        $group: {
          _id: "$channel_id",
          count: { $sum: 1 },
        },
      },
    ]);

    // Create a map of channel_id to subscriber count
    // Convert MongoDB Long objects to numbers for proper Map key matching
    const countMap = new Map(
      subscriberCounts.map((item) => [longToNumber(item._id), item.count])
    );

    // Combine company data with subscriber counts
    const companiesWithCounts = companies.map((company) => {
      // Convert MongoDB Long to number for lookup
      const channelIdNum = longToNumber(company.channel_id);
      return {
        id: company._id.toString(),
        name: company.name,
        description: company.description,
        website_url: company.website_url,
        subscriber_count: countMap.get(channelIdNum) || 0,
        rank: 0, // Will be set after sorting
      };
    });

    // Sort by subscriber count (descending) and assign ranks
    companiesWithCounts.sort((a, b) => b.subscriber_count - a.subscriber_count);
    companiesWithCounts.forEach((company, index) => {
      company.rank = index + 1;
    });

    return companiesWithCounts;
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
    companies.map(async (company) => ({
      ...company,
      logo: await companyLogo(company.website_url),
    }))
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
