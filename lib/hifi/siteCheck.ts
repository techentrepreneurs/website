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

const FOR_SALE = /domain(?: name| registration)? (?:has expired|(?:is|may be) (?:available )?for sale)|buy this domain/i;
/** Whether a page says its address has lapsed or is for sale, going by its words: line breaks and tags fall between them. */
const forSale = (html: string) => FOR_SALE.test(html
  .replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>|&nbsp;/gi, " ").replace(/\s+/g, " "));
/** Shops that take over the address of a lapsed domain. */
const RESELLER = /(?:^|\.)(?:hugedomains|afternic|sedo|dan|undeveloped|atom|bodis|parkingcrew)\.com$/;
const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; techstartups.gg)" };

/**
 * The company's website, or null when it should not be linked: the site is gone, its name is for
 * sale, or the address now forwards to somebody else (an expired name bought by a stranger).
 */
export const safeWebsite = unstable_cache(async (website: string): Promise<string | null> => {
  const url = /^https?:/.test(website) ? website : `https://${website}`;
  try {
    const response = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(8000),
    });
    // A site that refuses robots (401, 403, 429) is still a working site.
    if (response.status === 404 || response.status === 410 || response.status >= 500) return null;
    if (!sameSite(url, response.url)) return null;
    if (response.headers.get("content-type")?.includes("html") && forSale(await response.text())) return null;
    return url;
  } catch {
    return null;
  }
}, ["company-website-v4"], { revalidate: 86_400 });

/** What a browser would also stop at: no such name, nobody answering, somebody else's certificate. */
const NO_SITE = /^(?:ENOTFOUND|ECONNREFUSED|CERT_HAS_EXPIRED|ERR_TLS_CERT_ALTNAME_INVALID)$/;

/** Whether a link in a post still leads somewhere. One that is only slow, or shy of robots, does. */
export const linkWorks = unstable_cache(async (link: string): Promise<boolean> => {
  try {
    const { hostname } = new URL(link);
    // An address on the builder's own computer or network.
    if (!hostname.includes(".") || /^[\d.]+$/.test(hostname)) return false;
    // Discord shows the same page whether the message is there or not.
    if (/(?:^|\.)discord\.com$/.test(hostname)) return true;
    const response = await fetch(link, { headers: HEADERS, signal: AbortSignal.timeout(6000) });
    const html = response.headers.get("content-type")?.includes("html");
    if (!html) await response.body?.cancel();
    if (response.status === 404 || response.status === 410 || response.status >= 500) return false;
    return !RESELLER.test(new URL(response.url).hostname) && !(html && forSale(await response.text()));
  } catch (error) {
    const { cause } = error as { cause?: { code?: string } };
    return !NO_SITE.test(cause?.code ?? "");
  }
}, ["post-link-v2"], { revalidate: 86_400 });
