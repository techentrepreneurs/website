import { unstable_cache } from "next/cache";
import { companyLogo } from "@/app/profile-images";
import { listCompanies } from "@/lib/archive/data";
import { ArchiveList } from "./ArchiveList";

const logo = unstable_cache(async (url: string) => (url ? companyLogo(url) : null), ["archive-logo"], { revalidate: 86400 });

export default async function ArchivePage() {
  const companies = await listCompanies();
  const logos = await Promise.all(companies.map((company) => logo(company.websiteUrl)));
  return <ArchiveList companies={companies.map((company, i) => ({ ...company, logo: logos[i] }))} />;
}
