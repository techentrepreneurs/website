import "server-only";

export async function getInvite() {
  // lib/env validates the database even for public settings.
  if (process.env.MONGODB_URI) {
    try {
      return (await import("@/lib/env")).env.NEXT_PUBLIC_DISCORD_URL;
    } catch {
      // An invalid database setting should not hide the invite.
    }
  }
  return process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/Xrk5m6svGt";
}

export async function getOnlineCount(invite: string): Promise<number | null> {
  try {
    const code = new URL(invite).pathname.split("/").filter(Boolean).pop();
    const response = await fetch("https://discord.com/api/v10/invites/" + code + "?with_counts=true", {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;
    const { approximate_presence_count: count } = await response.json();
    return typeof count === "number" ? count : null;
  } catch {
    return null;
  }
}
