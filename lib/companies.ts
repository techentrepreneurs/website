import { cache } from "react";
import { connectDB } from "@/lib/db";
import { CompanyMetadata } from "@/lib/models/CompanyMetadata";
import { createSlug } from "@/lib/utils";

/** True while `next build` prerenders pages; false when a page revalidates in production. */
export const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

/** Every company, read once per render however many places ask. */
export const allCompanies = cache(async () => {
  await connectDB();
  return CompanyMetadata.find({}).lean().exec();
});

/** The company whose name slugs to `slug`, or null. Database errors throw. */
export const findCompany = cache(async (slug: string) => {
  const companies = await allCompanies();
  return companies.find((company) => createSlug(company.name) === slug) ?? null;
});
