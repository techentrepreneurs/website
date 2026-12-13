import "server-only";

import { unstable_cache } from "next/cache";
import type { mongo } from "mongoose";
import type { ICompanyMetadata } from "@/lib/models/CompanyMetadata";
import type { ICompanyChannel } from "@/lib/models/CompanyChannel";
import type { ICompanyUpdate } from "@/lib/models/CompanyUpdate";
import { createSlug } from "@/lib/utils";

type Builder = {
  name: string;
  avatar: string | null;
  href: string;
  description: string;
  opened: string;
};

type Update = {
  name: string;
  avatar: string | null;
  company: string | null;
  date: string;
  title: string;
  excerpt: string;
  image: string | null;
};

let warned = false;

function cachedFeed<T>(key: string, read: (db: mongo.Db) => Promise<T[]>) {
  const cached = unstable_cache(async () => {
    const { connectDB } = await import("@/lib/db");
    const { db } = await connectDB();
    if (!db) throw new Error("No database connection");
    return read(db);
  }, [key], { revalidate: 3600 });

  return async (): Promise<T[]> => {
    try {
      if (!process.env.MONGODB_URI) throw new Error("No MongoDB URI");
      return await cached();
    } catch {
      if (!warned) {
        console.warn("Builder data unavailable. Skipping affected homepage sections.");
        warned = true;
      }
      return [];
    }
  };
}

function shorten(value: string, limit: number) {
  if (value.length <= limit) return value;
  return value.slice(0, limit).replace(/\s+\S*$/, "").trimEnd() + "…";
}

function plainText(line: string) {
  return line
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<(?:[@#:/]|a:|t:)[^>]+>|@(?:everyone|here)\b/g, "")
    .replace(/<?(?:https?:\/\/|www\.)[^\s>)]+>?/gi, "")
    .replace(/^\s*(?:#{1,6}|-#|>+|[-+*•])\s+/g, "")
    .replace(/[*~|\x60]|__|(?<!\w)_|_(?!\w)/g, "")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\(\s*\)|\s+([.,!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function avatarURL(src: string | null) {
  if (!src || !src.startsWith("https://cdn.discordapp.com/")) return null;
  if (src.includes("/embed/avatars/")) return src;
  return src.replace(/\.(gif|png)(\?|$)/, ".webp$2").replace(/size=\d+/, "size=128");
}

// Several directory portraits have expired. Use the same author's latest public
// post in that channel before falling back to initials, never a different builder.
async function portrait(db: mongo.Db, owner: ICompanyChannel) {
  const primary = avatarURL(owner.owner_avatar_url);
  async function available(url: string | null) {
    if (!url) return false;
    try {
      const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(2000) });
      return response.ok;
    } catch {
      return false;
    }
  }
  if (await available(primary)) return primary;
  const post = await db.collection<ICompanyUpdate>("company_updates").findOne(
    { original_channel_id: owner.channel_id, "author.display_name": owner.owner_display_name,
      "author.bot": false, deleted_at: null },
    { sort: { created_at: -1 }, projection: { "author.avatar_url": 1 } },
  );
  const alternate = avatarURL(post?.author.avatar_url ?? null);
  return alternate !== primary && await available(alternate) ? alternate : null;
}

function projectLine({ name, description }: ICompanyMetadata) {
  const text = plainText(description);
  const summary = text.toLowerCase().startsWith(name.toLowerCase())
    ? text.slice(name.length).replace(/^\s+(?:is|creates)\s+/i, "")
    : text;
  const [what] = summary
    .replace(/^(?:an? |the )/i, "")
    .replace(/AI-powered |^(?:dynamic|comprehensive) |\(TTS\) /gi, "")
    .split(/\s+(?:that|which|designed|offering|for people|to help)\b|[.!]\s|, /);
  return shorten(what ? name + ": " + what : name, 70);
}

// Keep Discord snowflakes as BSON Longs until indexing them by their exact decimal strings.
export const getBuilders = cachedFeed<Builder>("hifi-builder-directory", async (db) => {
  const companies = await db.collection<ICompanyMetadata>("company_metadata")
    .find({ website_url: { $ne: "" } }, { projection: { channel_id: 1, name: 1, description: 1 } })
    .toArray();
  const ids = companies.map((company) => company.channel_id);
  const [owners, counts] = await Promise.all([
    db.collection<ICompanyChannel>("company_channels").find(
      { channel_id: { $in: ids } },
      { projection: { channel_id: 1, owner_display_name: 1, owner_avatar_url: 1, creation_date: 1 } },
    ).toArray(),
    db.collection("channel_subscriptions").aggregate<{ _id: mongo.Long; count: number }>([
      { $match: { subscribed: true, channel_id: { $in: ids } } },
      { $group: { _id: "$channel_id", count: { $sum: 1 } } },
    ]).toArray(),
  ]);
  const byChannel = new Map(owners.map((owner) => [String(owner.channel_id), owner]));
  const rank = new Map(counts.map(({ _id, count }) => [String(_id), count]));
  const ranked = companies
    .sort((a, b) => (rank.get(String(b.channel_id)) ?? 0) - (rank.get(String(a.channel_id)) ?? 0))
    .flatMap((company) => {
      const owner = byChannel.get(String(company.channel_id));
      if (!owner?.owner_display_name || !owner.creation_date) return [];
      return [{ company, owner }];
    })
    .slice(0, 12);
  return Promise.all(ranked.map(async ({ company, owner }) => ({
    name: owner.owner_display_name,
    avatar: await portrait(db, owner),
    description: projectLine(company),
    href: "/company/" + createSlug(company.name),
    opened: owner.creation_date.toLocaleDateString("en-US", {
      month: "short", year: "numeric", timeZone: "UTC",
    }),
  })));
});

async function refreshMedia(urls: string[]) {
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
      const url = new URL(refreshed);
      url.hostname = "media.discordapp.net";
      url.searchParams.set("format", "webp");
      url.searchParams.set("width", "884");
      images.set(original, url.href);
    }
  } catch {
    // A post's text stands on its own when Discord is unavailable.
  }
  return images;
}

export const getLiveUpdates = cachedFeed<Update>("hifi-public-updates", async (db) => {
  const [posts, companies] = await Promise.all([
    db.collection<ICompanyUpdate>("company_updates").find(
      { deleted_at: null, "author.bot": false },
      { projection: {
        original_channel_id: 1, content: 1, created_at: 1, "author.display_name": 1,
        "author.avatar_url": 1, "attachments.content_type": 1, "attachments.url": 1,
      } },
    ).sort({ created_at: -1 }).limit(60).toArray(),
    db.collection<ICompanyMetadata>("company_metadata")
      .find({}, { projection: { name: 1, channel_id: 1 } }).toArray(),
  ]);
  const links = new Map(companies.map((c) => [String(c.channel_id), "/company/" + createSlug(c.name)]));
  const seen = new Map<string, number>();
  const updates: Update[] = [];
  for (const post of posts) {
    const name = post.author.display_name;
    if (!name || (seen.get(name) ?? 0) >= 2) continue;
    const [first, ...rest] = post.content.split(/\r?\n/).map(plainText).filter(Boolean);
    if (!first || /^(?:test(?:ing)?(?: post| message)?|hello world)[\s\d!.]*$/i.test(first)) continue;
    const title = shorten(first, 85);
    const paragraphs = [first.slice(title.replace(/…$/, "").length).trim(), ...rest];
    let body = "";
    for (const paragraph of paragraphs) {
      if (!paragraph) continue;
      body = body ? body + " " + paragraph : paragraph;
      if (body.length >= 48) break;
    }
    if (body.length < 24) continue;
    const media = post.attachments?.find((a) => /^(image|video)\//.test(a.content_type ?? ""));
    updates.push({
      name,
      avatar: avatarURL(post.author.avatar_url),
      company: links.get(String(post.original_channel_id)) ?? null,
      date: post.created_at.toISOString(),
      title,
      excerpt: shorten(body, 220),
      image: media?.url ?? null,
    });
    seen.set(name, (seen.get(name) ?? 0) + 1);
    if (updates.length === 10) break;
  }
  const images = await refreshMedia(updates.flatMap(({ image }) => image ? [image] : []));
  return updates.map((post) => ({ ...post, image: post.image ? images.get(post.image) ?? null : null }));
});
