import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getFaviconUrl } from "@/lib/utils";

/** Google answers 404 (with a generic globe) when a site has no icon. Kept for a day. */
const readLogo = unstable_cache(async (src: string): Promise<string | null> => {
  const response = await fetch(src, { method: "HEAD", signal: AbortSignal.timeout(6000) });
  if (response.status >= 500) throw new Error(`Icon check failed: ${response.status}`);
  return response.ok ? response.url : null;
}, ["company-logo-v1"], { revalidate: 86_400 });

/** The company's icon, or null when its site has none. */
export const companyLogo = cache(async (websiteUrl: string) => {
  const src = getFaviconUrl(websiteUrl);
  if (!src) return null;
  // A check that timed out says nothing about the icon: ask once more, then let the browser
  // try. It falls back to the company's initial by itself.
  return readLogo(src).catch(() => readLogo(src)).catch(() => src);
});

/** A post's author picture. Old Discord addresses expire, so check before the page shows one. */
export const authorAvatar = cache(async (url?: string | null) => {
  if (!url?.startsWith("https://cdn.discordapp.com/") || url.includes("/embed/")) return null;
  try {
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(3000) });
    return response.ok ? response.url : null;
  } catch {
    return null;
  }
});
