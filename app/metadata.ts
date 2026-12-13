import type { Metadata } from "next";
import { showSamples } from "@/lib/hifi/samples";

export const siteOrigin = "https://www.techstartups.gg";
const preview = showSamples || process.env.VERCEL_ENV === "preview";
// The review project deploys as production. Share its own image, not the live site's.
const reviewHost = process.env.VERCEL_ENV === "preview"
  ? process.env.VERCEL_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const reviewOrigin = reviewHost ? `https://${reviewHost}` : `http://localhost:${process.env.PORT || 3000}`;
const images = [{
  url: `${preview ? reviewOrigin : siteOrigin}/tech-startups.png`,
  width: 1200,
  height: 630,
  alt: "Tech Startups: Build in Public. Not Alone. A conversation in the Discord community.",
}];

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: "Tech Startups - techstartups.gg",
  description:
    "A community for tech founders, builders, and startups to connect, share progress, and grow together.",
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: "Tech Startups",
    url: "./",
    images,
  },
  twitter: { card: "summary_large_image", images },
  icons: { icon: "/favicon.ico" },
  robots: preview ? { index: false, follow: false } : undefined,
};
