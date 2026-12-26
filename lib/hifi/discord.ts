import "server-only";

import { unstable_cache } from "next/cache";
import { once } from "./once";

// Discord blocks the whole network, not just this site, when calls come too fast or go on after
// it says stop. So calls leave one at a time, ten a second, and a block ends them all. Each route is
// bundled with its own copy of this file, so the line they wait in hangs on the process.
const GAP = 100;
const held = globalThis as typeof globalThis & { discordLine?: { last: Promise<void>; free: number; blockedUntil: number } };
const line = held.discordLine ??= { last: Promise.resolve(), free: 0, blockedUntil: 0 };

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const blocked = () => Date.now() < line.blockedUntil;
const refusal = () => new Response(null, { status: 429 });

/**
 * Asks Discord's API as the bot, or as any visitor for the public invite. While Discord refuses,
 * the answer is a 429 that never left here.
 */
export async function askDiscord(path: string, body?: object): Promise<Response> {
  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (!path.startsWith("/invites/")) headers.Authorization = "Bot " + process.env.DISCORD_BOT_TOKEN;
  for (let retried = false; ; retried = true) {
    if (blocked()) return refusal();
    line.last = line.last.then(() => sleep(line.free - Date.now())).then(() => { line.free = Date.now() + GAP; });
    await line.last;
    if (blocked()) return refusal();
    const response = await fetch("https://discord.com/api/v10" + path, {
      method: body ? "POST" : "GET",
      headers,
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (response.status !== 429) return response;
    const wait = (Number(response.headers.get("retry-after")) || 60) * 1000;
    // One room's own short limit: everyone waits it out, and this call asks once more.
    if (!retried && wait <= 3000 && !response.headers.has("x-ratelimit-global")) {
      line.free = Date.now() + wait + GAP;
      continue;
    }
    if (!blocked()) console.warn(`Discord refused a call. Not asking again for ${Math.ceil(wait / 1000)}s.`);
    line.blockedUntil = Date.now() + wait;
    return response;
  }
}

/** An answer every page shares for an hour. Throws when Discord doesn't give one, so that is never kept. */
export const readDiscord = unstable_cache(once("discord", async (path: string) => {
  const response = await askDiscord(path);
  if (!response.ok) throw new Error(`Discord answered ${response.status}`);
  return response.json();
}), ["discord-answer-v1"], { revalidate: 3600 });
