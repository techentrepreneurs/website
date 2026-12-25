import type { Metadata } from "next";
import { clip, notFoundMetadata, pageMetadata } from "@/app/metadata";
import { findProject, getProjects } from "@/lib/hifi/builders";
import { Company } from "./Company";

// Revalidate every hour
export const revalidate = 3600;

interface CompanyPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Prerender every company at build time.
export async function generateStaticParams() {
  try {
    return (await getProjects()).map(({ slug }) => ({ slug }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

export async function generateMetadata({ params }: CompanyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const company = await findProject(slug);
  if (!company) return notFoundMetadata;
  return pageMetadata({
    path: `/company/${slug}`,
    title: `${company.name} | Tech Startups`,
    description: company.description
      ? clip(company.description)
      : `Follow ${company.name}'s latest build-in-public updates in the Tech Startups community.`,
    ownImage: true,
  });
}

export default async function CompanyPage({ params }: CompanyPageProps) {
  return <Company slug={(await params).slug} />;
}
