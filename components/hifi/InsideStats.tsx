import "server-only";

import { cache } from "react";
import { env } from "@/lib/env";

export const getDiscordStats = cache(async (): Promise<{ members: number; online: number } | null> => {
  try {
    const code = new URL(env.NEXT_PUBLIC_DISCORD_URL).pathname.split("/").filter(Boolean).pop();
    if (!code) return null;

    const response = await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`, {
      next: { revalidate: 1200 },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;

    const { approximate_member_count: members, approximate_presence_count: online } = await response.json();
    return Number.isInteger(members) && Number.isInteger(online) ? { members, online } : null;
  } catch {
    return null;
  }
});
