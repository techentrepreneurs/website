import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { allCompanies, findCompany } from "@/lib/companies";
import { createSlug } from "@/lib/utils";

export const alt = "Company profile in the Tech Startups community";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

// Render every card at build like the pages, so share crawlers get a cached PNG.
export async function generateStaticParams() {
  try {
    const companies = await allCompanies();
    return companies.map((company) => ({ slug: createSlug(company.name) }));
  } catch {
    return [];
  }
}

const font = readFile(join(process.cwd(), "app/company/[slug]/Inter-Medium.ttf"));
const logo = readFile(join(process.cwd(), "public/hifi/hero/logo.svg"), "base64");
const globe = readFile(join(process.cwd(), "public/hifi/hero/globe.svg"), "base64");

function excerpt(name: string, description: string) {
  const text = description.replace(/\s+/g, " ").trim();
  const prefix = name + " is ";
  const summary = text.startsWith(prefix) ? text.slice(prefix.length) : text;
  const sentence = summary.split(/(?<=[.!?])\s/)[0];
  const start = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  if (start.length <= 150) return start;
  // Keep the opening clause when possible, without cutting into an aside.
  const clause = start.search(/, \w+ing | \(/);
  if (clause >= 60 && clause <= 120) return start.slice(0, clause) + ".";
  const comma = start.lastIndexOf(",", 115);
  const cut = comma >= 75 ? comma : start.lastIndexOf(" ", 115);
  if (cut < 0) return "";
  const words = start.slice(0, cut).replace(/\s*\([^)]*$/, "");
  return words.replace(/ (and|or|by|a|the)$|[,;:]$/, "") + "…";
}

export default async function CompanyImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = await findCompany(slug);
  if (!company) {
    const generic = await readFile(join(process.cwd(), "public/tech-startups.png"));
    return new Response(generic, { headers: { "Content-Type": contentType } });
  }

  const { name, description } = company;
  const summary = excerpt(name, description ?? "");
  const fontSize = name.length > 26 ? 58 : name.length > 14 ? 76 : 100;

  return new ImageResponse(
    <div style={{
      ...size, display: "flex", flexDirection: "column", justifyContent: "center",
      backgroundColor: "#0a0a0a",
      paddingLeft: 80, paddingRight: 400, color: "#e8e8e8", fontFamily: "Inter", fontWeight: 500,
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, width: 760, height: 540,
        backgroundImage: "radial-gradient(ellipse at 1% 20%, #1b1b1b, #0a0a0a 69%)",
      }} />
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders embedded SVGs */}
      <img src={`data:image/svg+xml;base64,${await logo}`} alt="" width={265} height={30} />
      <div style={{ marginTop: 38, fontSize, lineHeight: 1.08, letterSpacing: "-0.06em" }}>{name}</div>
      {summary && (
        <div style={{ marginTop: 22, fontSize: 32, letterSpacing: "-0.01em", lineHeight: 1.34, color: "#aaa" }}>
          {summary}
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders embedded SVGs */}
      <img src={`data:image/svg+xml;base64,${await globe}`} alt="" width={300} height={300}
        style={{ position: "absolute", top: 165, right: 64, transform: "rotate(-15deg)", opacity: 0.09 }} />
    </div>,
    { ...size, fonts: [{ name: "Inter", data: await font, weight: 500 }] },
  );
}
