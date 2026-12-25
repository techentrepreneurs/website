import "server-only";

import { cache } from "react";
import { env } from "@/lib/env";

type DiscordStats = { members: string; online: number; guildId: string };

const code = new URL(env.NEXT_PUBLIC_DISCORD_URL).pathname.split("/").filter(Boolean).pop();
export const inviteApi = `https://discord.com/api/v10/invites/${code}`;

export const getDiscordStats = cache(async (): Promise<DiscordStats | null> => {
  try {
    const response = await fetch(
      `${inviteApi}?with_counts=true`,
      { next: { revalidate: 900 }, signal: AbortSignal.timeout(2500) },
    );
    if (!response.ok) return null;

    const { approximate_member_count: members, approximate_presence_count: online, guild } =
      await response.json();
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
