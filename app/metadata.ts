import type { Metadata } from "next";
import { showSamples } from "@/lib/hifi/samples";

/** The one public host. Canonicals, og:url, the sitemap and structured data always use it. */
export const siteOrigin = "https://www.techstartups.gg";
export const siteName = "Tech Startups";

/**
 * Noindex hosts: the review project (a production build with sample content) and
 * Vercel preview deployments. Production (Vercel production or Cloudflare) has
 * neither flag, so it is indexable.
 */
export const noindex = showSamples || process.env.VERCEL_ENV === "preview";

// The review project deploys as production. It serves its own share images, not the live site's.
const deployHost = process.env.VERCEL_ENV === "preview"
  ? process.env.VERCEL_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const deployOrigin = deployHost ? `https://${deployHost}` : `http://localhost:${process.env.PORT || 3000}`;

/** Where relative asset URLs (share images, generated cards) resolve. */
const assetOrigin = noindex ? deployOrigin : siteOrigin;

const shareImage = {
  url: "/tech-startups.png",
  width: 1200,
  height: 630,
  alt: "Tech Startups: Build in Public. Not Alone. A conversation in the Discord community.",
};

const homeTitle = "Tech Startups: Discord Community for Startup Founders";
const homeDescription =
  "A free Discord community for people building their own products. Post your progress, get honest feedback and meet other founders. Join with a short intro.";

type PageMeta = {
  /** Path on the public host, starting with "/". */
  path: string;
  /** The full title, brand included. */
  title: string;
  description: string;
  /** Leave the share image to a route's own opengraph-image file. */
  ownImage?: boolean;
};

/** Title, description, canonical and share tags for one route, all on the www host. */
export function pageMetadata({ path, title, description, ownImage = false }: PageMeta): Metadata {
  const url = path === "/" ? siteOrigin : `${siteOrigin}${path}`;
  // Next treats a present-but-undefined `images` key as "no image" and drops the
  // route's opengraph-image file, so leave the key out entirely.
  const images = ownImage ? {} : { images: [shareImage] };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName, locale: "en_US", url, title, description, ...images },
    twitter: { card: "summary_large_image", title, description, ...images },
  };
}

/** For app/not-found.tsx and unknown dynamic routes: no canonical, no og:url, never indexed. */
export const notFoundMetadata: Metadata = {
  title: { absolute: "Page not found | Tech Startups" },
  description: "This page moved or never existed. The company directory and the home page are still here.",
  robots: { index: false, follow: !noindex },
  alternates: { canonical: null },
  openGraph: {
    type: "website",
    siteName,
    title: "Page not found | Tech Startups",
    description: "This page moved or never existed. The company directory and the home page are still here.",
    images: [shareImage],
  },
  twitter: { card: "summary_large_image", title: "Page not found | Tech Startups", images: [shareImage] },
};

/** Clip text for a meta description at a word boundary. */
export function clip(text: string, max = 155) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

export const metadata: Metadata = {
  metadataBase: new URL(assetOrigin),
  ...pageMetadata({ path: "/", title: homeTitle, description: homeDescription }),
  applicationName: siteName,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
};
