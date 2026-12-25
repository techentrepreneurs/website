import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { ICompanyUpdate } from "@/lib/models/CompanyUpdate";
import { getDiscordStats } from "@/components/hifi/discordStats";
import { INSIDE_ROLE } from "./serverFacts";
import { keepOffHome, saysPaused } from "./postText";
import { personName } from "./profile";
import { isMedia } from "./updateImages";

/** One room in the server's list. Builder rooms belong to one project each. */
export type Room = { id: string; name: string; emoji?: string; voice: boolean; builder: boolean };
export type Group = { name: string; rooms: Room[] };

/** A builder's latest public update, as the server's own bot summarises it and as they wrote it. */
export type Post = {
  id: string;
  room: string;
  channel: string;
  author: string;
  avatar: string;
  date: string;
  title: string;
  points: string[];
  body: string;
  images: { src: string; ratio: number }[];
};

type Channel = {
  id: string; name: string; type: number; position: number; parent_id: string | null;
  permission_overwrites?: { id: string; allow: string }[];
};

const VOICE = 2, CATEGORY = 4, VIEW = BigInt(1024);

// Shown when Discord can't be read: the rooms that have been there from the start.
const FALLBACK: Group[] = [
  ["", "📣-announcements"], ["Welcome", "👮-rules"], ["Builders", "👷-builder-updates", "🙋-be-a-builder"],
  ["General", "💬-main", "📍-useful-resources"], ["Other", "🤔-off-topic", "🤣-memes"],
].map(([name, ...rooms]) => ({ name, rooms: rooms.map((room) => toRoom({ id: room, name: room, type: 0 }, false)) }));

function toRoom({ id, name, type }: Pick<Channel, "id" | "name" | "type">, builder: boolean): Room {
  // Builder rooms end in their follower count ("sparkle・1🔔"); emoji rooms start with one.
  const [, emoji, label] = /^(\p{Extended_Pictographic}\uFE0F?)\s*(.+)$/u.exec(name) ?? [];
  return { id, name: (label ?? name).replace(/・.*$/, ""), emoji, voice: type === VOICE, builder };
}

/** Names wear their role’s colour, as in Discord: green for mods, blue for builders. */
export const roleColor = (author: string) => /^(Alper|Will|Lost)$/.test(author) ? "#6aba73" : "#a9c9ff";

/** The rooms a member sees today, in the server's own order. */
export const getRooms = cache(async (): Promise<Group[]> => {
  const token = process.env.DISCORD_BOT_TOKEN;
  const guild = process.env.DISCORD_GUILD_ID || (await getDiscordStats())?.guildId;
  if (!token || !guild) return FALLBACK;
  try {
    const response = await fetch(`https://discord.com/api/v10/guilds/${guild}/channels`, {
      headers: { Authorization: `Bot ${token}` },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return FALLBACK;
    const channels: Channel[] = await response.json();
    const open = channels.filter(({ type, permission_overwrites = [] }) => type !== CATEGORY &&
      permission_overwrites.some(({ id, allow }) => id === INSIDE_ROLE && BigInt(allow) & VIEW));
    const inOrder = (a: Channel, b: Channel) =>
      Number(a.type === VOICE) - Number(b.type === VOICE) || a.position - b.position;
    const groups = [{ id: null, name: "" }, ...channels.filter(({ type }) => type === CATEGORY).sort(inOrder)]
      .filter(({ name }) => !/^retired/i.test(name))
      .map(({ id, name }) => ({
        name,
        rooms: open.filter(({ parent_id }) => (parent_id ?? null) === id).sort(inOrder)
          .map((channel) => toRoom(channel, /^companies/i.test(name))),
      }))
      .filter(({ rooms }) => rooms.length);
    return groups.length ? groups : FALLBACK;
  } catch {
    return FALLBACK;
  }
});

// News about someone's health or a loss stays in the server: the builder's update before it is shown.
const PERSONAL = /\b(health|illness|hospital|surgery|cancer|passed away|funeral|divorce|suicid\w*)\b/i;
const SWEARING = /\b(fuck\w*|(?:bull)?shit\w*|bitch\w*)\b/i;

const tidy = (text: string) => text
  .replace(/<(?:a?:\w+:|[@#&!:/]+|t:)[^>\s]*>|@(?:everyone|here)\b/g, "")
  .replace(/\s*—\s*/g, ", ");

/** Their own words, cut at a paragraph and before any swearing. Addresses are shown as plain text by the window. */
function excerpt(content: string, limit = 1500) {
  const kept: string[] = [];
  let length = 0;
  for (const paragraph of tidy(content).replace(/^-# .*$/gm, "").split(/\n{2,}/)) {
    if (SWEARING.test(paragraph) || (length && length + paragraph.length > limit)) break;
    kept.push(paragraph);
    length += paragraph.length;
  }
  return kept.join("\n\n").trim();
}

async function answers(url: string) {
  try {
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(3000) });
    return response.ok;
  } catch {
    return false;
  }
}

// A saved picture stops working when its owner changes it. Ask Discord for today's.
async function portrait(saved: string | null, user: string) {
  const small = saved?.startsWith("https://cdn.discordapp.com/")
    ? saved.replace(/\.(gif|png)(\?|$)/, ".webp$2").replace(/size=\d+/, "size=96") : null;
  if (small && await answers(small)) return small;
  const plain = `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user) >> BigInt(22)) % BigInt(6))}.png`;
  try {
    const response = await fetch(`https://discord.com/api/v10/users/${user}`, {
      headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` }, signal: AbortSignal.timeout(3000),
    });
    const { avatar } = await response.json();
    return avatar ? `https://cdn.discordapp.com/avatars/${user}/${avatar}.webp?size=96` : plain;
  } catch {
    return plain;
  }
}

type Saved = ICompanyUpdate & { ai_summary?: { title?: string; summary?: string } };

const readPosts = unstable_cache(async (rooms: { id: string; name: string }[]): Promise<Post[]> => {
  const { connectDB } = await import("@/lib/db");
  const { mongo } = await import("mongoose");
  const { db } = await connectDB();
  if (!db) throw new Error("No database connection");
  const posts = await Promise.all(rooms.map(async ({ id, name }) => {
    const recent = await db.collection<Saved>("company_updates").find(
      { original_channel_id: mongo.Long.fromString(id) as unknown as number, deleted_at: null, "author.bot": false },
      { projection: { content: 1, created_at: 1, attachments: 1, ai_summary: 1,
        "author.id": 1, "author.display_name": 1, "author.avatar_url": 1 } },
    ).sort({ created_at: -1 }).limit(5).toArray();
    const post = recent.find(({ content, ai_summary }) => ai_summary?.title && excerpt(content ?? "") &&
      !keepOffHome(content) && !saysPaused(content, name) &&
      !PERSONAL.test(`${content} ${ai_summary.summary}`) && !SWEARING.test(`${ai_summary.title} ${ai_summary.summary}`));
    if (!post) return null;
    return {
      id: String(post._id),
      room: id,
      channel: name,
      author: personName(post.author.display_name, name),
      avatar: await portrait(post.author.avatar_url, String(post.author.id)),
      date: post.created_at.toISOString(),
      title: tidy(post.ai_summary!.title!),
      points: tidy(post.ai_summary!.summary ?? "").split(/\s*•\s*/).map((point) => point.trim()).filter(Boolean),
      body: excerpt(post.content),
      images: post.attachments.flatMap((file, index) => isMedia(file) && file.width && file.height
        ? [{ src: `/api/hifi/update-image/${post._id}/${index}`, ratio: file.width / file.height }] : []).slice(0, 2),
    };
  }));
  return posts.filter((post): post is NonNullable<typeof post> => !!post)
    .sort((a, b) => b.date.localeCompare(a.date));
}, ["hifi-room-posts-v5"], { revalidate: 3600 });

/** The latest update from every builder whose room is open today, newest first. */
export const getPosts = cache(async (): Promise<Post[]> => {
  const rooms = (await getRooms()).flatMap((group) => group.rooms).filter((room) => room.builder);
  if (!rooms.length || !process.env.MONGODB_URI) return [];
  try {
    return await readPosts(rooms.map(({ id, name }) => ({ id, name })));
  } catch {
    return [];
  }
});

/** "Dec 15", or "Dec 15, 2025" once the year has turned. */
export function shortDate(iso: string) {
  const date = new Date(iso);
  const sameYear = date.getUTCFullYear() === new Date().getUTCFullYear();
  return date.toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: sameYear ? undefined : "numeric", timeZone: "UTC",
  });
}

// Alper's December 15 update, quoted in the hero.
const QUOTED = "1286458802509451335/messages/1582344517250711602";

/** The hearts on the quoted update, counted live. */
export const getHearts = cache(async (): Promise<number | null> => {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) return null;
  try {
    const response = await fetch(`https://discord.com/api/v10/channels/${QUOTED}`, {
      headers: { Authorization: `Bot ${token}` }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    const { reactions = [] }: { reactions?: { emoji: { name: string }; count: number }[] } = await response.json();
    return reactions.find(({ emoji }) => emoji.name.startsWith("❤"))?.count ?? null;
  } catch {
    return null;
  }
});
