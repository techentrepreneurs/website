// The one public setting browser code needs. Kept apart from lib/env.ts, whose Zod
// validation would otherwise ship to every page through the error screens.
export const DISCORD_URL = process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/Xrk5m6svGt";
