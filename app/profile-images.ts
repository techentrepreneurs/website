import { cache } from "react";
import { getFaviconUrl } from "@/lib/utils";

// Google returns a 404 (and a generic globe) for missing icons. Old Discord
// avatar links also expire. Check the CDN at page generation, not in the browser.
const availableImage = cache(async (src: string) => {
  if (!src) return null;
  try {
    const response = await fetch(src, {
      method: "HEAD",
      signal: AbortSignal.timeout(3000),
    });
    return response.ok ? response.url : null;
  } catch {
    return null;
  }
});

export function companyLogo(websiteUrl: string) {
  return availableImage(getFaviconUrl(websiteUrl));
}

export function authorAvatar(url?: string) {
  return url?.startsWith("https://cdn.discordapp.com/") ? availableImage(url) : null;
}
