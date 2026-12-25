import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { mongo } from "mongoose";
import type { ICompanyMetadata } from "@/lib/models/CompanyMetadata";
import type { ICompanyChannel } from "@/lib/models/CompanyChannel";
import type { IAttachment, ICompanyUpdate } from "@/lib/models/CompanyUpdate";
import { createSlug } from "@/lib/utils";
import { askDiscord } from "./discord";
import { isMedia, refreshMedia } from "./updateImages";
import { describeProject, personName } from "./profile";
import { capital, digest, keepOffHome, opening, plainText, saysPaused, summary, withoutOthersHealth, type Block } from "./postText";

/** A project somebody builds in public on the server: one per builder channel. */
export type Project = {
  /** The channel's Discord id. */
  id: string;
  slug: string;
  name: string;
  /** A short line for cards: "Movie and TV show discovery platform". */
  line: string;
  description: string;
  website: string;
  builder: { id: string; name: string; avatar: string | null };
  /** The first and the latest update the site has. */
  started: string;
  latest: string;
  updates: number;
  /** Posts in each of the last twelve calendar months, this month last. */
  monthly: number[];
  /** What the latest update says, when it suits a listing. */
  headline: string;
  /** The channel is open on the server today, and its builder has not said work is paused. */
  open: boolean;
  paused: boolean;
};

export type LiveUpdate = {
  project: Pick<Project, "slug" | "name" | "builder">;
  date: string;
  title: string;
  excerpt: Block[];
  picture: { src: string; ratio: number | null; video: boolean } | null;
};

/** True while `next build` prerenders pages; false when a page revalidates in production. */
export const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

const DAY = 86_400_000;
const ACTIVE_DAYS = 90;
const activeSince = (days = ACTIVE_DAYS) => new Date(Date.now() - days * DAY);

/**
 * Builders without a company record get a page from their own posts when their channel is open or
 * they have posted since this date. It is fixed so that a page, once shared, never disappears.
 */
const PAGES_SINCE = new Date("2026-09-25T00:00:00Z");

/** Test channels, and the server's own. */
const NOT_BUILDERS = /^(?:test|zzz|thebestcompany|tech-startups)/i;

async function database() {
  const { connectDB } = await import("@/lib/db");
  const { db } = await connectDB();
  if (!db) throw new Error("No database connection");
  return db;
}

function avatarURL(src: string | null | undefined) {
  if (!src || !/^https:\/\/cdn\.discordapp\.com\/(?:avatars|guilds|embed\/avatars)\//.test(src)) return null;
  // Discord's stock pictures say nothing about anyone: the card shows an initial instead.
  if (src.includes("/embed/")) return null;
  return src.replace(/\.(gif|png)(\?|$)/, ".webp$2").replace(/size=\d+/, "size=128");
}

/** False only when the server says the picture is gone. After a timeout the browser tries, with its own fallback. */
async function available(url: string | null) {
  if (!url) return false;
  try {
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(4000) });
    return response.status >= 500 || (response.ok && !!response.headers.get("content-type")?.startsWith("image/"));
  } catch {
    return true;
  }
}

/**
 * People change their picture, which retires the saved address. A Discord message always carries
 * its author's picture of today, and every channel has its own allowance, so reading each
 * builder's latest post never runs into the limit that profile lookups share.
 */
const pictureOn = unstable_cache(async (channel: string, message: string): Promise<string | null> => {
  const response = await askDiscord(`/channels/${channel}/messages/${message}`);
  if (!response.ok) throw new Error(`Discord message unavailable: ${response.status}`);
  const { author } = await response.json();
  return author.avatar ? `https://cdn.discordapp.com/avatars/${author.id}/${author.avatar}.webp?size=128` : null;
}, ["discord-author-picture-v1"], { revalidate: 86_400 });

/** The picture a builder has today, or a saved one that still loads when their post is gone. */
async function portrait(channel: string, message: string | null, ...saved: (string | null | undefined)[]) {
  if (process.env.DISCORD_BOT_TOKEN && message) {
    try {
      return await pictureOn(channel, message);
    } catch {
      // Fall back to the saved addresses.
    }
  }
  for (const url of new Set(saved.map(avatarURL))) if (await available(url)) return url;
  return null;
}

/** "Acme is a planning app that…" without the name it sits under. */
function withoutName(name: string, description: string) {
  const text = plainText(description);
  if (!text.toLowerCase().startsWith(name.toLowerCase())) return text;
  return text.slice(name.length).replace(/^\s+is\s+/i, "").trim();
}

/** Of these messages, the ones their channel no longer has. Nothing is called deleted unless Discord was read that far back. */
async function missingFrom(channel: string, messages: string[]) {
  const missing = new Set(messages);
  let before = "";
  for (let page = 0; page < 20 && missing.size; page++) {
    const response = await askDiscord(`/channels/${channel}/messages?limit=100${before && `&before=${before}`}`);
    if (!response.ok) return [];
    const found: { id: string }[] = await response.json();
    for (const { id } of found) missing.delete(id);
    if (found.length < 100) return [...missing];
    before = found[found.length - 1].id;
    if ([...missing].every((id) => BigInt(id) > BigInt(before))) return [...missing];
  }
  return [...missing].filter((id) => BigInt(id) > BigInt(before));
}

/** Updates taken down on Discord since they were saved. Whoever deletes a post there wants it gone here too. */
const readDeleted = unstable_cache(async (): Promise<string[]> => {
  if (!process.env.DISCORD_BOT_TOKEN) return [];
  const db = await database();
  const [posts, open, records] = await Promise.all([
    db.collection<ICompanyUpdate>("company_updates").find(
      { deleted_at: null, "author.bot": false },
      { projection: { original_channel_id: 1, original_message_id: 1, created_at: 1 } },
    ).toArray(),
    db.collection<ICompanyChannel>("company_channels").find({ is_retired: { $ne: true } }, { projection: { channel_id: 1 } }).toArray(),
    db.collection<ICompanyMetadata>("company_metadata").find({}, { projection: { channel_id: 1 } }).toArray(),
  ]);
  const shown = new Set([...open, ...records].map(({ channel_id }) => String(channel_id)));
  for (const post of posts) if (post.created_at >= PAGES_SINCE) shown.add(String(post.original_channel_id));
  const messages = new Map([...shown].map((channel) => [channel, [] as string[]]));
  for (const post of posts) messages.get(String(post.original_channel_id))?.push(String(post.original_message_id));
  return (await Promise.all([...messages].map(([channel, ids]) => missingFrom(channel, ids).catch(() => [])))).flat();
}, ["discord-deleted-posts-v1"], { revalidate: 3600 });

const getDeleted = cache(readDeleted);

/** Leaves deleted updates out of a query. */
export const standing = async () => ({
  deleted_at: null, "author.bot": false,
  original_message_id: { $nin: (await getDeleted()).map((id) => mongo.Long.fromString(id) as unknown as number) },
});

type Activity = {
  _id: mongo.Long; updates: number; months: number[]; started: Date; latest: Date; first: string[]; last: string; authors: { id: mongo.Long; name: string; url: string; message: mongo.Long }[];
};

const readProjects = unstable_cache(async (): Promise<Project[]> => {
  const [db, match] = await Promise.all([database(), standing()]);
  const [channels, records, activity] = await Promise.all([
    db.collection<ICompanyChannel>("company_channels").find(
      { channel_name: { $not: NOT_BUILDERS } },
      { projection: { channel_id: 1, channel_name: 1, owner_ids: 1, owner_display_name: 1, owner_avatar_url: 1, is_retired: 1 } },
    ).toArray(),
    db.collection<ICompanyMetadata>("company_metadata").find({}).toArray(),
    db.collection("company_updates").aggregate<Activity>([
      { $match: match },
      { $sort: { created_at: 1 } },
      { $group: {
        _id: "$original_channel_id",
        updates: { $sum: 1 },
        months: { $push: { $add: [{ $multiply: [{ $year: "$created_at" }, 12] }, { $month: "$created_at" }] } },
        started: { $first: "$created_at" },
        latest: { $last: "$created_at" },
        last: { $last: "$content" },
        first: { $firstN: { input: "$content", n: 3 } },
        authors: { $lastN: { input: { id: "$author.id", name: "$author.display_name", url: "$author.avatar_url", message: "$original_message_id" }, n: 12 } },
      } },
    ]).toArray(),
  ]);
  // Keep Discord ids as their exact decimal strings: they don't fit a JavaScript number.
  const recordOf = new Map(records.map((record) => [String(record.channel_id), record]));
  const activityOf = new Map(activity.map((row) => [String(row._id), row]));

  const read = async (channel: (typeof channels)[number]): Promise<Project | null> => {
    const id = String(channel.channel_id);
    const posts = activityOf.get(id);
    const record = recordOf.get(id);
    if (!posts || !(record || !channel.is_retired || posts.latest >= PAGES_SINCE)) return null;
    const last = withoutOthersHealth(posts.last ?? "");

    const own = record ?? describeProject(channel.channel_name, posts.first.map((post) => withoutOthersHealth(post ?? "")));
    const name = "website" in own ? own.name : own.name.split(" | ")[0];
    const slug = createSlug(own.name);
    if (!slug) return null;
    const monthly = Array<number>(12).fill(0);
    const today = new Date();
    const firstMonth = today.getUTCFullYear() * 12 + today.getUTCMonth() + 1 - 11;
    for (const month of posts.months) {
      if (month >= firstMonth) monthly[month - firstMonth]++;
    }
    // Co-founders share a channel and people rename themselves: whoever of them posted last, by today's name.
    const owners = (channel.owner_ids ?? []).map(String);
    const author = posts.authors.findLast(({ id }) => owners.includes(String(id)));
    const user = author ? String(author.id) : owners[0] ?? "";
    const paused = saysPaused(last, name);
    const line = capital(opening(withoutName(name, own.description)));
    return {
      id, slug, name, line, paused,
      open: !channel.is_retired && !paused,
      description: own.description,
      website: "website" in own ? own.website as string : record!.website_url,
      builder: {
        id: user,
        name: personName(author?.name ?? channel.owner_display_name ?? "", name),
        avatar: await portrait(id, author ? String(author.message) : null, author?.url, user === owners[0] ? channel.owner_avatar_url : null),
      },
      started: posts.started.toISOString(),
      latest: posts.latest.toISOString(),
      updates: posts.updates, monthly,
      headline: last && !keepOffHome(posts.last) ? summary(last, name, line) : "",
    };
  };
  // Whoever the home page shows goes first, while Discord still answers.
  const since = activeSince();
  const recent = (channel: (typeof channels)[number]) => (activityOf.get(String(channel.channel_id))?.latest ?? 0) >= since;
  const projects = [
    ...await Promise.all(channels.filter(recent).map(read)),
    ...await Promise.all(channels.filter((channel) => !recent(channel)).map(read)),
  ];

  // One page per address: a company record keeps it over a builder of the same name.
  const seen = new Set<string>();
  return projects
    .filter((project): project is Project => !!project)
    .sort((a, b) => Number(recordOf.has(b.id)) - Number(recordOf.has(a.id)) || b.latest.localeCompare(a.latest))
    .filter(({ slug }) => !seen.has(slug) && seen.add(slug))
    .sort((a, b) => b.latest.localeCompare(a.latest));
}, ["hifi-projects-v14"], { revalidate: 3600 });

/** Every project with a page, latest update first. Throws when the database can't be read. */
export const getProjects = cache(readProjects);

export const findProject = cache(async (slug: string) =>
  (await getProjects()).find((project) => project.slug === slug) ?? null);

let warned = false;
/** The home page leaves out a section it can't fill. */
async function orNothing<T>(read: () => Promise<T[]>): Promise<T[]> {
  try {
    if (!process.env.MONGODB_URI) throw new Error("No MongoDB URI");
    return await read();
  } catch {
    if (!warned) console.warn("Builder data unavailable. Skipping affected homepage sections.");
    warned = true;
    return [];
  }
}

/**
 * People who posted an update in the last eight months: those building here now, then the rest, as
 * the directory has them, the longest logs first. This row is for faces: whoever has no picture is met in the updates and the directory instead.
 */
export const getBuilders = () => orNothing(async () => {
  const since = activeSince(240).toISOString();
  const active = (await getProjects())
    .filter(({ latest, builder, line, paused }) => latest >= since && !paused && builder.name && line);
  const pictured = active.filter(({ builder }) => builder.avatar);
  return (pictured.length > 5 ? pictured : active)
    .sort((a, b) => Number(b.open) - Number(a.open) || b.updates - a.updates || b.latest.localeCompare(a.latest))
    .slice(0, 12)
    // A wheel is skimmed: "Movie and TV show discovery platform", without its "A".
    .map((project) => ({ ...project, line: capital(opening(project.line.replace(/^(?:an?|the) /i, ""), 70)) }));
});

/** The attachment whose shape loses the least in the card's frame. */
function bestAttachment(attachments: IAttachment[]) {
  let best = -1;
  let score = -1;
  attachments.forEach((file, index) => {
    if (!isMedia(file)) return;
    const ratio = file.width && file.height ? file.width / file.height : 0;
    const fit = ratio && Math.min(ratio / 2.1, 1.3 / ratio);
    if (fit > score) [best, score] = [index, fit];
  });
  return best;
}

const readUpdates = unstable_cache(async (): Promise<LiveUpdate[]> => {
  const [db, projects, match] = await Promise.all([database(), getProjects(), standing()]);
  const posts = await db.collection<ICompanyUpdate>("company_updates").find(
    { ...match, created_at: { $gte: activeSince() } },
    { projection: { original_channel_id: 1, content: 1, created_at: 1, attachments: 1 } },
  ).sort({ created_at: -1 }).toArray();

  // Each builder's newest post that suits the home page.
  const projectOf = new Map(projects.map((project) => [project.id, project]));
  const chosen = new Map<string, { post: (typeof posts)[number]; update: LiveUpdate; original?: string }>();
  for (const post of posts) {
    const id = String(post.original_channel_id);
    const project = projectOf.get(id);
    if (!project || project.paused || chosen.has(id) || !post.content || keepOffHome(post.content)) continue;
    const { title, excerpt } = digest(withoutOthersHealth(post.content), project.name);
    if (title.length < 6) continue;
    const { slug, name, builder } = project;
    const update: LiveUpdate = {
      project: { slug, name, builder }, date: post.created_at.toISOString(), title, excerpt, picture: null,
    };
    const index = bestAttachment(post.attachments ?? []);
    if (index < 0) {
      chosen.set(id, { post, update });
      continue;
    }
    const { url, width, height, content_type } = post.attachments[index];
    update.picture = {
      src: `/api/hifi/update-image/${post._id}/${index}`,
      ratio: width && height ? width / height : null,
      video: !!content_type?.startsWith("video/"),
    };
    chosen.set(id, { post, update, original: url });
  }

  // A picture Discord no longer serves leaves its post standing in words.
  const cards = [...chosen.values()].slice(0, 14);
  const media = await refreshMedia(cards.flatMap(({ original }) => original ?? []));
  return Promise.all(cards.map(async ({ update, original }) => {
    const served = original && await available(media.get(original) ?? null);
    return served ? update : { ...update, picture: null };
  }));
}, ["hifi-live-updates-v9"], { revalidate: 3600 });

export const getLiveUpdates = () => orNothing(readUpdates);

/** The latest posts of one project, newest first, as the site may show them. */
export async function getPosts(id: string, limit: number) {
  const [db, match] = await Promise.all([database(), standing()]);
  const posts = await db.collection<ICompanyUpdate>("company_updates")
    .find({
      ...match, original_channel_id: mongo.Long.fromString(id) as unknown as number,
    })
    .sort({ created_at: -1 }).limit(limit).toArray();
  return posts
    .map((post) => ({ ...post, content: withoutOthersHealth(String(post.content ?? "")) }))
    .filter(({ content, attachments }) => content || attachments?.length);
}
