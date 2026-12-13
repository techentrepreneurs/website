import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db";
import { hasFileStore } from "./access";
import { fileUrl } from "./fileUrl";

/**
 * Reads the retired-company archive: database `discord_archive` on the site's
 * MongoDB cluster, written by the Verify Bot repo's `scripts/channel_archive.py`.
 * `raw` fields are Discord's own JSON. The site only reads.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = { _id: string; [field: string]: any };

async function archiveDb() {
  const conn = await connectDB();
  return conn.getClient().db(process.env.ARCHIVE_DB || "discord_archive");
}

export interface ArchiveCompany {
  id: string;
  name: string;
  description: string;
  websiteUrl: string;
  owner: string;
  firstAt: string | null;
  lastAt: string | null;
  posts: number;
  replies: number;
}

/** "masas-technologies・14🔔" -> "Masas Technologies", for channels with no company record. */
function channelTitle(name: string) {
  return name
    .split("・")[0]
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function companyOf(doc: Doc): ArchiveCompany {
  const meta = doc.company?.metadata ?? {};
  return {
    id: doc._id,
    name: meta.name || channelTitle(doc.name),
    description: meta.description || doc.topic || "",
    websiteUrl: meta.website_url || "",
    owner: doc.company?.channel?.owner_display_name || "",
    firstAt: doc.first_message_at ? new Date(doc.first_message_at).toISOString() : null,
    lastAt: doc.last_message_at ? new Date(doc.last_message_at).toISOString() : null,
    posts: doc.message_count ?? 0,
    replies: doc.thread_message_count ?? 0,
  };
}

const COMPANY_FIELDS = {
  name: 1, topic: 1, first_message_at: 1, last_message_at: 1, message_count: 1, thread_message_count: 1,
  "company.metadata.name": 1, "company.metadata.description": 1, "company.metadata.website_url": 1,
  "company.channel.owner_display_name": 1,
};

export const listCompanies = unstable_cache(
  async (): Promise<ArchiveCompany[]> => {
    const db = await archiveDb();
    const docs = await db
      .collection<Doc>("channels")
      .find({ kind: "channel", message_count: { $gt: 0 } }, { projection: COMPANY_FIELDS })
      .sort({ last_message_at: -1 })
      .toArray();
    // Active dates come from people's posts, not the bot's inactivity warnings.
    const spans = await db
      .collection<Doc>("messages")
      .aggregate<{ _id: string; first: Date; last: Date }>([
        { $match: { "raw.author.bot": { $ne: true }, "raw.webhook_id": { $exists: false } } },
        { $group: { _id: "$root_channel_id", first: { $min: "$created_at" }, last: { $max: "$created_at" } } },
      ])
      .toArray();
    const byChannel = new Map(spans.map((span) => [span._id, span]));
    return docs.map((doc) => {
      const span = byChannel.get(doc._id);
      return companyOf(span ? { ...doc, first_message_at: span.first, last_message_at: span.last } : doc);
    });
  },
  ["archive-companies"],
  { revalidate: 3600 }
);

export interface ArchivePerson {
  id: string;
  name: string;
  /** A URL, ready to use. */
  avatar: string | null;
  bot: boolean;
}

export interface ArchiveFile {
  key: string;
  name: string;
  size: number;
  type: "image" | "video" | "file";
  width?: number;
  height?: number;
  alt?: string;
}

export interface ArchiveEmbed {
  url?: string;
  title?: string;
  description?: string;
  provider?: string;
  image?: string;
  fields: { name: string; value: string }[];
}

export interface ArchiveReaction {
  label: string;
  image?: string;
  count: number;
}

export interface ArchiveMessage {
  id: string;
  author: string;
  at: string;
  edited: boolean;
  pinned: boolean;
  content: string;
  replyTo?: { author: string; snippet: string };
  forwarded?: string;
  files: ArchiveFile[];
  embeds: ArchiveEmbed[];
  reactions: ArchiveReaction[];
  stickers: string[];
  thread?: { name: string; messages: ArchiveMessage[] };
}

export interface ArchiveDetail {
  company: ArchiveCompany;
  threads: number;
  people: Record<string, ArchivePerson>;
  labels: Record<string, string>;
  messages: ArchiveMessage[];
}

const SHOWN_TYPES = new Set([0, 19, 20, 23]);

/** The archived avatar, or Discord's own link when no file store is set (it works until they change it). */
function avatarUrl(user: Doc | undefined, raw: Doc) {
  if (hasFileStore() && user?.avatar_file?.key && !user.avatar_file.missing) return fileUrl(user.avatar_file.key);
  return raw.avatar ? `https://cdn.discordapp.com/avatars/${raw.id}/${raw.avatar}.png?size=128` : null;
}

function personName(user: Doc | undefined, raw: Doc) {
  return user?.member?.nick || raw.global_name || raw.username || "Former member";
}

function fileType(contentType: string | undefined, name: string): ArchiveFile["type"] {
  if (contentType?.startsWith("image/") || /\.(png|jpe?g|gif|webp|avif)$/i.test(name)) return "image";
  if (contentType?.startsWith("video/") || /\.(mp4|mov|webm)$/i.test(name)) return "video";
  return "file";
}

function toMessage(doc: Doc, people: Record<string, ArchivePerson>): ArchiveMessage {
  const raw = doc.raw;
  // With no file store configured, show text only rather than broken images.
  const files = (hasFileStore() ? doc.files ?? [] : []) as Doc[];
  const stored = (kind: string, match: (f: Doc) => boolean) =>
    files.find((f) => f.kind === kind && !f.missing && match(f))?.key as string | undefined;

  const attachments = [
    ...(raw.attachments ?? []),
    ...((raw.message_snapshots ?? []) as Doc[]).flatMap((s) => s.message?.attachments ?? []),
  ];
  const ref = raw.referenced_message;
  const forwarded = ((raw.message_snapshots ?? []) as Doc[]).map((s) => s.message?.content).filter(Boolean).join("\n\n");

  return {
    id: doc._id,
    author: raw.author.id,
    at: new Date(doc.created_at).toISOString(),
    edited: Boolean(raw.edited_timestamp),
    pinned: Boolean(raw.pinned),
    content: raw.content ?? "",
    replyTo:
      raw.type === 19 && ref
        ? {
            author: people[ref.author?.id]?.name ?? personName(undefined, ref.author ?? {}),
            snippet: (ref.content || "Attachment").replace(/\s+/g, " ").slice(0, 120),
          }
        : undefined,
    forwarded: forwarded || undefined,
    files: attachments.flatMap((a: Doc) => {
      const key = stored("attachment", (f) => f.id === a.id);
      if (!key) return [];
      const name = a.filename ?? "file";
      return [{ key, name, size: a.size ?? 0, type: fileType(a.content_type, name), width: a.width, height: a.height, alt: a.description }];
    }),
    embeds: ((raw.embeds ?? []) as Doc[])
      .map((e, index) => ({
        url: e.url,
        title: e.title ?? e.author?.name,
        description: e.description,
        provider: e.provider?.name,
        image: stored("embed_image", (f) => f.index === index) ?? stored("embed_thumbnail", (f) => f.index === index),
        fields: ((e.fields ?? []) as Doc[]).map((f) => ({ name: f.name, value: f.value })),
      }))
      .filter((e) => e.title || e.description || e.image),
    reactions: ((raw.reactions ?? []) as Doc[]).map((r) => ({
      label: r.emoji.id ? `:${r.emoji.name}:` : r.emoji.name,
      image: r.emoji.id ? stored("emoji", (f) => f.id === r.emoji.id) : undefined,
      count: r.count,
    })),
    stickers: ((raw.sticker_items ?? []) as Doc[]).map((s) => stored("sticker", (f) => f.id === s.id)).filter(Boolean) as string[],
  };
}

function hasSomething(m: ArchiveMessage) {
  return Boolean(m.content || m.forwarded || m.files.length || m.embeds.length || m.stickers.length || m.thread);
}

export async function getCompany(id: string): Promise<ArchiveDetail | null> {
  if (!/^\d{15,22}$/.test(id)) return null;
  const db = await archiveDb();
  const channel = await db.collection<Doc>("channels").findOne({ _id: id, kind: "channel" });
  if (!channel) return null;

  const [docs, threads] = await Promise.all([
    db
      .collection<Doc>("messages")
      .find({ root_channel_id: id }, { projection: { reaction_users: 0, "raw.components": 0, "raw.mentions": 0 } })
      .sort({ created_at: 1 })
      .toArray(),
    db.collection<Doc>("channels").find({ kind: "thread", parent_id: id }, { projection: { name: 1 } }).toArray(),
  ]);

  const mentioned = new Set<string>();
  for (const d of docs) for (const [, uid] of (d.raw.content ?? "").matchAll(/<@!?(\d+)>/g)) mentioned.add(uid);
  const userIds = [...new Set([...docs.map((d) => d.author_id), ...mentioned])];
  const users = await db
    .collection<Doc>("users")
    .find({ _id: { $in: userIds } }, { projection: { raw: 1, member: 1, avatar_file: 1 } })
    .toArray();
  const byId = new Map(users.map((u) => [u._id as string, u]));

  const people: Record<string, ArchivePerson> = {};
  for (const d of docs) {
    const raw = d.raw.author;
    const user = byId.get(raw.id);
    people[raw.id] ??= {
      id: raw.id,
      name: personName(user, raw),
      avatar: avatarUrl(user, raw),
      bot: Boolean(raw.bot || d.raw.webhook_id),
    };
  }

  const labels: Record<string, string> = {};
  for (const uid of mentioned) {
    const user = byId.get(uid);
    if (user) labels[`@${uid}`] = personName(user, user.raw);
  }
  const channelIds = new Set<string>();
  for (const d of docs) for (const [, cid] of (d.raw.content ?? "").matchAll(/<#(\d+)>/g)) channelIds.add(cid);
  if (channelIds.size) {
    const named = await db
      .collection<Doc>("channels")
      .find({ _id: { $in: [...channelIds] } }, { projection: { name: 1 } })
      .toArray();
    for (const c of named) labels[`#${c._id}`] = c.name;
  }

  const threadNames = new Map(threads.map((t) => [t._id as string, t.name as string]));
  const byChannel = new Map<string, Doc[]>();
  for (const d of docs) byChannel.set(d.channel_id, [...(byChannel.get(d.channel_id) ?? []), d]);
  const threadMessages = (tid: string) =>
    (byChannel.get(tid) ?? [])
      .filter((d) => SHOWN_TYPES.has(d.raw.type))
      .map((d) => toMessage(d, people))
      .filter(hasSomething);

  const placed = new Set<string>();
  const messages: ArchiveMessage[] = [];
  for (const d of byChannel.get(id) ?? []) {
    const type = d.raw.type;
    let message: ArchiveMessage | null = null;
    let threadId: string | undefined;
    if (SHOWN_TYPES.has(type)) {
      message = toMessage(d, people);
      if (threadNames.has(d._id)) threadId = d._id;
    } else if (type === 18) {
      threadId = d.raw.message_reference?.channel_id;
      if (threadId && threadNames.has(threadId)) {
        message = { ...toMessage(d, people), content: "", files: [], embeds: [], reactions: [] };
      }
    }
    if (!message) continue;
    if (threadId && threadNames.has(threadId) && !placed.has(threadId)) {
      placed.add(threadId);
      const replies = threadMessages(threadId);
      if (replies.length) message.thread = { name: threadNames.get(threadId)!, messages: replies };
    }
    if (hasSomething(message)) messages.push(message);
  }
  for (const [tid, name] of threadNames) {
    if (placed.has(tid)) continue;
    const replies = threadMessages(tid);
    if (!replies.length) continue;
    const [first, ...rest] = replies;
    messages.push({ ...first, thread: rest.length ? { name, messages: rest } : undefined });
  }
  messages.sort((a, b) => a.at.localeCompare(b.at));

  const human = docs.filter((d) => !d.raw.author.bot && !d.raw.webhook_id);
  const span = human.length ? { first_message_at: human[0].created_at, last_message_at: human.at(-1)!.created_at } : {};
  return { company: companyOf({ ...channel, ...span }), threads: threads.length, people, labels, messages };
}
