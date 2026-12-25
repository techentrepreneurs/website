import "server-only";

import { unstable_cache } from "next/cache";

const bare = (url: string) => new URL(url).hostname.replace(/^www\./, "");
/** The part people read as the name: "framekit" in framekit.co.uk. */
const label = (host: string) => host.split(".")[0];

/**
 * Whether a redirect stayed with the same company. Comparing the last two labels would call every
 * .co.uk or .vercel.app address one site, so a move counts only inside the address itself
 * (acme.com to app.acme.com) or under the same name (acme.com to acme.tech).
 */
export function sameSite(from: string, to: string) {
  const [a, b] = [bare(from), bare(to)];
  return a === b
    || b.endsWith(`.${a}`)
    || (a.endsWith(`.${b}`) && !SHARED.test(b))
    || (label(a).length > 3 && label(a) === label(b));
}

/** Suffixes strangers share: co.uk, com.au, vercel.app, github.io and the like. */
const SHARED = /^(?:(?:co|com|org|net|gov|ac|edu)\.[a-z]{2}|(?:vercel|netlify|web|pages|fly|onrender|herokuapp|github|gitlab|framer|webflow|lovable|replit|vly)\.(?:app|dev|io|com|site|website))$/;

const FOR_SALE = /domain(?: name)? (?:is|may be) (?:available )?for sale|buy this domain|this domain has expired/i;

/**
 * The company's website, or null when it should not be linked: the site is gone, its name is for
 * sale, or the address now forwards to somebody else (an expired name bought by a stranger).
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
    if (!sameSite(url, response.url)) return null;
    if (response.headers.get("content-type")?.includes("html") && FOR_SALE.test(await response.text())) return null;
    return url;
  } catch {
    return null;
  }
}, ["company-website-v2"], { revalidate: 86_400 });
