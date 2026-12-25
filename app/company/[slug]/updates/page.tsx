import type { Metadata } from "next";
import { notFoundMetadata, pageMetadata } from "@/app/metadata";
import { findProject } from "@/lib/hifi/builders";
import { Company } from "../Company";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

// Built the first time someone asks for one.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = await findProject(slug);
  if (!company) return notFoundMetadata;
  return pageMetadata({
    path: `/company/${slug}/updates`,
    title: `Every ${company.name} update | Tech Startups`,
    description: `All ${company.updates} build-in-public updates from ${company.name}, newest first.`,
    ownImage: true,
  });
}

/** A builder's whole log, newest first. */
export default async function UpdatesPage({ params }: Props) {
  return <Company slug={(await params).slug} all />;
}
