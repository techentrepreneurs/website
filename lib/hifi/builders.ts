import "server-only";

import { unstable_cache } from "next/cache";
import type { mongo } from "mongoose";
import type { ICompanyMetadata } from "@/lib/models/CompanyMetadata";
import type { ICompanyChannel } from "@/lib/models/CompanyChannel";
import type { IAttachment, ICompanyUpdate } from "@/lib/models/CompanyUpdate";
import { isMedia, refreshMedia } from "./updateImages";
import { createSlug } from "@/lib/utils";

type Builder = {
  name: string;
  avatar: string;
  href: string;
  description: string;
  opened: string;
};

type Update = {
  name: string;
  avatar: string;
  company: string | null;
  date: string;
  title: string;
  image: string;
  focus: "top" | "bottom" | undefined;
  /** The image's width over its height, when Discord recorded its size. */
  ratio: number | null;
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
  if (!src || !/^https:\/\/cdn\.discordapp\.com\/(?:avatars|guilds)\//.test(src)) return null;
  return src.replace(/\.(gif|png)(\?|$)/, ".webp$2").replace(/size=\d+/, "size=128");
}

async function available(url: string | null) {
  if (!url) return false;
  try {
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(3000) });
    return response.ok && response.headers.get("content-type")?.startsWith("image/");
  } catch {
    return false;
  }
}

// Some directory portraits have expired. Only use a replacement published by
// the same display name in that company's channel.
async function portrait(db: mongo.Db, owner: ICompanyChannel) {
  const primary = avatarURL(owner.owner_avatar_url);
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
    .replace(/^(?:AI-powered|dynamic|comprehensive) |\(TTS\) /gi, "")
    .split(/\s+(?:that|which|designed|offering|for people|to help)\b|[.!]\s|, /);
  const [project] = name.split(" | ");
  const activity = summary.split(" by streamlining ")[1]?.split(/[.!]/)[0];
  return shorten(what ? project + ": " + (activity || what) : project, 70);
}

// Keep Discord snowflakes as BSON Longs until indexing them by their exact decimal strings.
export const getBuilders = cachedFeed<Builder>("hifi-builder-projects-v3", async (db) => {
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
  const cards = await Promise.all(ranked.map(async ({ company, owner }) => ({
    name: owner.owner_display_name,
    avatar: await portrait(db, owner),
    description: projectLine(company),
    href: "/company/" + createSlug(company.name),
    opened: owner.creation_date.toLocaleDateString("en-US", {
      month: "short", year: "numeric", timeZone: "UTC",
    }),
  })));
  return cards.filter((card): card is Builder => !!card.avatar);
});

// Prefer the attachment that loses the least to cover cropping across
// both panel shapes (442 × 210 on desktop, 244 × 187 on mobile).
function bestAttachment(attachments: IAttachment[]) {
  let best = -1;
  let score = -1;
  attachments.forEach((file, index) => {
    if (!isMedia(file)) return;
    const ratio = file.width && file.height ? file.width / file.height : 0;
    const fit = Math.min(ratio / (442 / 210), (244 / 187) / ratio);
    if (fit > score) {
      best = index;
      score = fit;
    }
  });
  return best;
}

const readUpdates = cachedFeed<Update>("hifi-image-updates-v6", async (db) => {
  const [posts, companies] = await Promise.all([
    db.collection<ICompanyUpdate>("company_updates").find(
      {
        deleted_at: null,
        "author.bot": false,
        "author.avatar_url": /^https:\/\/cdn\.discordapp\.com\/(avatars|guilds)\//,
        "attachments.content_type": /^(image|video)\//,
      },
      { projection: {
        original_channel_id: 1, content: 1, created_at: 1, "author.display_name": 1,
        "author.avatar_url": 1, "attachments.content_type": 1, "attachments.url": 1,
        "attachments.width": 1, "attachments.height": 1,
      } },
    ).sort({ created_at: -1 }).limit(80).toArray(),
    db.collection<ICompanyMetadata>("company_metadata")
      .find({}, { projection: { name: 1, channel_id: 1 } }).toArray(),
  ]);

  const links = new Map(companies.map((c) => [String(c.channel_id), "/company/" + createSlug(c.name)]));
  const seen = new Set<string>();
  const candidates: (Update & { original: string })[] = [];
  for (const post of posts) {
    const name = post.author.display_name;
    const avatar = avatarURL(post.author.avatar_url);
    const index = bestAttachment(post.attachments);
    if (!name || !avatar || index < 0 || seen.has(name)) continue;

    const lines = post.content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const heading = lines.find((line) => /^(?:#{1,6} |\*\*)/.test(line));
    const title = plainText(heading || lines[0] || "");
    if (title.length < 6 || /^(?:test(?:ing)?(?: post| message)?|hello world)[\s\d!.]*$/i.test(title)) continue;
    const { url, width, height } = post.attachments[index];
    candidates.push({
      name, avatar,
      company: links.get(String(post.original_channel_id)) ?? null,
      date: post.created_at.toISOString(),
      title: shorten(title.replace(/^(.{30,49}), .{10,}$/, "$1"), 54),
      image: "/api/hifi/update-image/" + post._id + "/" + index,
      // Hunt's Capture button sits on the lower edge. For charts and tall
      // screenshots prefer the top, where the headline figures live.
      focus: String(post._id) === "6aff91a1bf07578f30171702" ? "bottom"
        : width && height && width / height < 1.4 ? "top" : undefined,
      ratio: width && height ? width / height : null,
      original: url,
    });
    seen.add(name);
    if (candidates.length === 16) break;
  }

  // Check a few extra candidates: Discord can retire old avatars or attachments.
  const portraits = await Promise.all(candidates.map((post) => available(post.avatar)));
  const selected = candidates.filter((_, i) => portraits[i]).slice(0, 9);
  const media = await refreshMedia(selected.map((post) => post.original));
  const cards = await Promise.all(selected.map(async ({ original, ...card }) => {
    const url = media.get(original);
    return url && await available(url) ? card : null;
  }));
  const usable = cards.filter((card): card is Update => !!card);
  // A failed CDN refresh must not replace the last good feed for an hour.
  if (selected.length && !usable.length) throw new Error("No update images available");
  return usable;
});

export async function getLiveUpdates() {
  return process.env.DISCORD_BOT_TOKEN ? readUpdates() : [];
}
