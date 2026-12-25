import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getDiscordStats } from "@/components/hifi/discordStats";

export type ServerFacts = { members?: string; channels?: string; updates?: string };

/** "1,422" updates reads as "1,400+": always at or below the real count. */
const floor = (count: number) => `${(Math.floor(count / 100) * 100).toLocaleString("en-US")}+`;

async function guildId() {
  return process.env.DISCORD_GUILD_ID || (await getDiscordStats())?.guildId;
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
  const [stats, builders] = await Promise.allSettled([getDiscordStats(), builderCounts()]);
  return {
    // Everyone who has joined the server, the number Discord itself shows.
    members: stats.status === "fulfilled" ? stats.value?.members : undefined,
    ...(builders.status === "fulfilled" ? builders.value : {}),
  };
});
