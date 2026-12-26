import type { Metadata } from "next";
import { pageMetadata } from "../metadata";
import { JoinCta } from "@/components/hifi/JoinCta";
import { companyLogo } from "../profile-images";
import { SiteHeader } from "@/components/hifi/SiteHeader";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import inner from "@/app/inner.module.css";
import { DirectoryList } from "./DirectoryList";
import { getProjects, type Project } from "@/lib/hifi/builders";
import { isBuildPhase } from "@/lib/hifi/once";
import { safeWebsite } from "@/lib/hifi/siteCheck";

export const metadata: Metadata = pageMetadata({
  path: "/directory",
  title: "Company Directory | Tech Startups",
  description:
    "Startups that have built in public in the Tech Startups Discord: see what each team makes and read their updates.",
});

// Revalidate every 1 hour (3600 seconds)
export const revalidate = 3600;

async function companies(): Promise<Project[]> {
  try {
    return await getProjects();
  } catch (error) {
    // At build an empty list beats a failed deploy. At runtime throw, so a
    // revalidation keeps the last good directory instead of caching an empty one.
    if (!isBuildPhase) throw error;
    console.error("Error fetching companies:", error);
    return [];
  }
}

const day = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

export default async function DirectoryPage() {
  const entries = await Promise.all((await companies()).map(async (project) => {
    const website = project.website ? await safeWebsite(project.website) : null;
    const { slug, name, description, line, builder, open, headline, latest, updates } = project;
    return {
      slug, name, description, line, open, website, updates,
      builder: { name: builder.name, avatar: open ? builder.avatar : null },
      headline,
      logo: !open && website ? await companyLogo(website) : null,
      date: day(latest, open ? { month: "short", day: "numeric" } : { month: "short", year: "numeric" }),
    };
  }));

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
