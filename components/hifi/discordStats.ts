import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { env } from "@/lib/env";
import { askDiscord } from "@/lib/hifi/discord";
import { once } from "@/lib/hifi/once";

type DiscordStats = { members: string; online: number; guildId: string };

const code = new URL(env.NEXT_PUBLIC_DISCORD_URL).pathname.split("/").filter(Boolean).pop();
export const invitePath = `/invites/${code}`;

const readInvite = unstable_cache(once("invite", async () => {
  const response = await askDiscord(`${invitePath}?with_counts=true`);
  if (!response.ok) throw new Error(`Discord answered ${response.status}`);
  return response.json();
}), ["discord-invite-v1"], { revalidate: 900 });

export const getDiscordStats = cache(async (): Promise<DiscordStats | null> => {
  try {
    const { approximate_member_count: members, approximate_presence_count: online, guild } =
      await readInvite();
    if (!Number.isInteger(members) || !Number.isInteger(online) || !guild?.id) return null;
    return {
      members: `${(Math.floor(members / 100) * 100).toLocaleString("en-US")}+`,
      online,
      guildId: guild.id,
    };
  } catch {
    return null;
  }
});
