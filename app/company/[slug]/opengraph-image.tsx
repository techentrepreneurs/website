import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { history, month } from "./Activity";
import { findProject, getProjects } from "@/lib/hifi/builders";

export const alt = "Company profile in the Tech Startups community";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

// Render every card at build like the pages, so share crawlers get a cached PNG.
export async function generateStaticParams() {
  try {
    return (await getProjects()).map(({ slug }) => ({ slug }));
  } catch {
    return [];
  }
}

const font = readFile(join(process.cwd(), "app/company/[slug]/Inter-Medium.ttf"));
const logo = readFile(join(process.cwd(), "public/hifi/hero/logo.svg"), "base64");
const globe = readFile(join(process.cwd(), "public/hifi/hero/globe.svg"), "base64");

/** The builder's picture as a PNG, the format this renderer reads. */
async function portrait(src: string | null) {
  if (!src) return null;
  try {
    const response = await fetch(src.replace(".webp", ".png"), { signal: AbortSignal.timeout(4000) });
    if (!response.ok || response.headers.get("content-type") !== "image/png") return null;
    return `data:image/png;base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function CompanyImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = await findProject(slug);
  if (!company) {
    const generic = await readFile(join(process.cwd(), "public/tech-startups.png"));
    return new Response(generic, { headers: { "Content-Type": contentType } });
  }

  const { name, line, builder, monthly } = company;
  const face = await portrait(builder.avatar);
  const fontSize = name.length > 26 ? 56 : name.length > 15 ? 74 : 102;
  const peak = Math.max(3, ...monthly);
  const today = new Date();
  const start = new Date(today);
  start.setUTCMonth(start.getUTCMonth() - 11, 1);

  return new ImageResponse(
    <div style={{
      ...size, display: "flex", flexDirection: "column", padding: "60px 76px",
      backgroundColor: "#0a0a0a", color: "#e8e8e8", fontFamily: "Inter", fontWeight: 500,
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, width: 800, height: 580,
        backgroundImage: "radial-gradient(ellipse at 1% 20%, #1b1b1b, #0a0a0a 69%)",
      }} />
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders embedded SVGs */}
      <img src={`data:image/svg+xml;base64,${await logo}`} alt="" width={265} height={30} />
      {/* eslint-disable-next-line @next/next/no-img-element -- embedded brand mark */}
      <img src={`data:image/svg+xml;base64,${await globe}`} alt="" width={280} height={280}
        style={{ position: "absolute", top: 86, right: 64, transform: "rotate(-15deg)", opacity: 0.07 }} />
      <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center" }}>
        <div style={{ maxWidth: 800, fontSize, lineHeight: 1.07, letterSpacing: "-0.06em", lineClamp: 2, wordBreak: "break-word" }}>{name}</div>
        {line && (
          <div style={{ marginTop: 16, maxWidth: 680, fontSize: 34, letterSpacing: "-0.025em", lineHeight: 1.25, color: "#aaa", lineClamp: 3 }}>
            {line}
          </div>
        )}
      </div>
      <div style={{
        display: "flex", alignItems: "center", gap: 22, padding: "24px 34px",
        borderRadius: 32, backgroundColor: "#141414", border: "1px solid #262626",
      }}>
        {face ? (
          // eslint-disable-next-line @next/next/no-img-element -- embedded PNG
          <img src={face} alt="" width={80} height={80} style={{ borderRadius: 40 }} />
        ) : (
          <div style={{ display: "flex", width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center", fontSize: 36, backgroundColor: "#292929" }}>
            {Array.from(builder.name)[0]?.toUpperCase()}
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          <div style={{ fontSize: 34, letterSpacing: "-0.04em", lineClamp: 1 }}>{builder.name}</div>
          <div style={{ fontSize: 25, color: "#aaa", letterSpacing: "-0.02em" }}>{history(company)}</div>
        </div>
        {monthly.some(Boolean) && <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "flex-end", height: 48, gap: 12 }}>
            {monthly.map((count, index) => (
              <div key={index} style={{
                width: 9, height: count ? Math.round(count / peak * 46) : 5, borderRadius: 5,
                backgroundColor: count ? "#d6d6d6" : "#383838",
              }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, color: "#999" }}>
            <span>{month(start.toISOString())}</span>
            <span>{month(today.toISOString())}</span>
          </div>
        </div>}
      </div>
    </div>,
    { ...size, fonts: [{ name: "Inter", data: await font, weight: 500 }] },
  );
}
