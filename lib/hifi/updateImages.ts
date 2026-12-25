import "server-only";

import { unstable_cache } from "next/cache";
import type { IAttachment } from "@/lib/models/CompanyUpdate";

/** Attachments the site leaves out, by Discord id. Their posts stay, without them. */
const LEFT_OUT = new Set([
  "1584173278350672053", "1582344515052896256", "1517269664034721962", "1501165153121734758",
  "1501165153935298671", "1469031306972364892", "1462586721328693430", "1462586721916031061",
  "1456172341007618048", "1434235301529911336", "1429988303607955528", "1424978632601899038",
  "1417682935347417170", "1411921473286967366", "1400915113787265114", "1383447972385132726",
  "1380386125079642173", "1377249164311920680", "1359275966895096021",
  "1517269664663605489", "1433013682287284234", "1392100706135183501",
]);

/** A picture or video the site may show. Every page and the image route ask here. */
export function isMedia(attachment: Pick<IAttachment, "url" | "content_type">) {
  const [, id] = attachment.url.match(/^https:\/\/cdn\.discordapp\.com\/attachments\/\d+\/(\d+)\//) ?? [];
  return !!id && !LEFT_OUT.has(id) && /^(image|video)\//.test(attachment.content_type ?? "");
}

// Discord's signed CDN links for these attachments, freshly signed.
async function refreshURLs(urls: string[]) {
  const fresh = new Map<string, URL>();
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token || !urls.length) return fresh;
  try {
    const response = await fetch("https://discord.com/api/v10/attachments/refresh-urls", {
      method: "POST",
      headers: { Authorization: "Bot " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ attachment_urls: urls }),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!response.ok) return fresh;
    const { refreshed_urls } = await response.json();
    for (const { original, refreshed } of refreshed_urls) {
      if (!refreshed || !urls.includes(original)) continue;
      const url = new URL(refreshed);
      if (url.origin !== "https://cdn.discordapp.com" || url.pathname !== new URL(original).pathname) continue;
      fresh.set(original, url);
    }
  } catch {
    // Only successfully refreshed attachments are served.
  }
  return fresh;
}

// Still images (and a video's first frame) through Discord's resizing proxy.
export async function refreshMedia(urls: string[]) {
  const images = new Map<string, string>();
  for (const [original, url] of await refreshURLs(urls)) {
    url.hostname = "media.discordapp.net";
    url.searchParams.set("format", "webp");
    url.searchParams.set("width", "884");
    images.set(original, url.href);
  }
  return images;
}

const fourHours = 4 * 60 * 60;

export async function getUpdateImage(original: string) {
  // Rotate the key, not just the ISR age: a quiet site must never serve the
  // previous window's stale signature while it revalidates in the background.
  const window = Math.floor(Date.now() / (fourHours * 1000));
  return unstable_cache(async () => {
    const url = (await refreshMedia([original])).get(original);
    if (!url) throw new Error("Discord attachment unavailable");
    return url;
  }, ["hifi-update-image", original, String(window)], { revalidate: fourHours })();
}

// The playable file itself, for video attachments.
export async function getUpdateVideo(original: string) {
  const window = Math.floor(Date.now() / (fourHours * 1000));
  return unstable_cache(async () => {
    const url = (await refreshURLs([original])).get(original);
    if (!url) throw new Error("Discord attachment unavailable");
    return url.href;
  }, ["hifi-update-video", original, String(window)], { revalidate: fourHours })();
}
