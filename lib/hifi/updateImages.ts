import "server-only";

import { unstable_cache } from "next/cache";
import type { IAttachment } from "@/lib/models/CompanyUpdate";

export function isMedia(attachment: Pick<IAttachment, "url" | "content_type">) {
  return /^(image|video)\//.test(attachment.content_type ?? "") &&
    attachment.url.startsWith("https://cdn.discordapp.com/attachments/");
}

export async function refreshMedia(urls: string[]) {
  const images = new Map<string, string>();
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token || !urls.length) return images;
  try {
    const response = await fetch("https://discord.com/api/v10/attachments/refresh-urls", {
      method: "POST",
      headers: { Authorization: "Bot " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ attachment_urls: urls }),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!response.ok) return images;
    const { refreshed_urls } = await response.json();
    for (const { original, refreshed } of refreshed_urls) {
      if (!refreshed || !urls.includes(original)) continue;
      const url = new URL(refreshed);
      if (url.origin !== "https://cdn.discordapp.com" || url.pathname !== new URL(original).pathname) continue;
      url.hostname = "media.discordapp.net";
      url.searchParams.set("format", "webp");
      url.searchParams.set("width", "884");
      images.set(original, url.href);
    }
  } catch {
    // Only successfully refreshed attachments belong in the carousel.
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
