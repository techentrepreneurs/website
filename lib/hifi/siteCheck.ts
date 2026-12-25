import "server-only";

import { unstable_cache } from "next/cache";

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "").split(".").slice(-2).join(".");

/**
 * The company's website, or null when it should not be linked: the site is gone, or the
 * address now forwards to somebody else's domain (an expired name bought by a stranger).
 */
export const safeWebsite = unstable_cache(async (website: string): Promise<string | null> => {
  const url = /^https?:/.test(website) ? website : `https://${website}`;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; techstartups.gg)" },
      signal: AbortSignal.timeout(8000),
    });
    // A site that refuses robots (401, 403, 429) is still a working site.
    if (response.status === 404 || response.status === 410 || response.status >= 500) return null;
    return host(response.url) === host(url) ? url : null;
  } catch {
    return null;
  }
}, ["company-website-v1"], { revalidate: 86_400 });
