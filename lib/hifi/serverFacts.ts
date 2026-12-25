import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";

// The "verified" role: everyone who can use the member rooms.
export const INSIDE_ROLE = "1347695084677890138";

export type ServerFacts = { inside?: string; channels?: string; updates?: string };

/** "6,109" people reads as "6,100+": always at or below the real count. */
const floor = (count: number) => `${(Math.floor(count / 100) * 100).toLocaleString("en-US")}+`;

async function guildId() {
  const { getDiscordStats } = await import("@/components/hifi/discordStats");
  return process.env.DISCORD_GUILD_ID || (await getDiscordStats())?.guildId;
}

async function insideCount() {
  const token = process.env.DISCORD_BOT_TOKEN;
  const guild = await guildId();
  if (!token || !guild) return undefined;
  const response = await fetch(`https://discord.com/api/v10/guilds/${guild}/roles/member-counts`, {
    headers: { Authorization: `Bot ${token}` },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) return undefined;
  const count = (await response.json())[INSIDE_ROLE];
  return Number.isInteger(count) ? floor(count) : undefined;
}

// Test channels, and the server's own.
const NOT_BUILDERS = /^(test|zzz|thebestcompany|tech-startups)/i;

const builderCounts = unstable_cache(async () => {
  const { connectDB } = await import("@/lib/db");
  const { mongo } = await import("mongoose");
  const guild = await guildId();
  if (!guild) throw new Error("No server id");
  // The collection also holds a few posts from the bot's test server.
  const guild_id = mongo.Long.fromString(guild);
  const { db } = await connectDB();
  if (!db) throw new Error("No database connection");
  const [channels, updates] = await Promise.all([
    db.collection("company_channels").countDocuments({ guild_id, channel_name: { $not: NOT_BUILDERS } }),
    db.collection("company_updates").countDocuments({ guild_id, deleted_at: null }),
  ]);
  return { channels: floor(channels), updates: floor(updates) };
}, ["hifi-builder-counts-v2"], { revalidate: 3600 });

/** Counts for the home page. A count that can't be read is left out, never guessed. */
export const getServerFacts = cache(async (): Promise<ServerFacts> => {
  const [inside, builders] = await Promise.allSettled([insideCount(), builderCounts()]);
  return {
    inside: inside.status === "fulfilled" ? inside.value : undefined,
    ...(builders.status === "fulfilled" ? builders.value : {}),
  };
});
