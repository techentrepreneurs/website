// Server only: reads the server's Discord scheduled events with a bot token.
// Imported by the Events server component; never import from a client file.
import { env } from "@/lib/env";
import { getDiscordStats, inviteApi } from "./discordStats";
import type { EventItem } from "./Events";

// The Figma writes times in Central European time ("5PM CEST").
const TIME_ZONE = "Europe/Berlin";
const API = "https://discord.com/api/v10";
const MAX_EVENTS = 3;

type RecurrenceRule = {
  frequency: 0 | 1 | 2 | 3; // yearly, monthly, weekly, daily
  interval: number;
  by_weekday: number[] | null; // 0 = Monday
  by_n_weekday: { n: number; day: number }[] | null;
  by_month_day: number[] | null;
};

export type DiscordScheduledEvent = {
  id: string;
  guild_id: string;
  name: string;
  description?: string | null;
  scheduled_start_time: string;
  status: 1 | 2 | 3 | 4; // scheduled, active, completed, canceled
  recurrence_rule?: RecurrenceRule | null;
};

const WEEKDAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
const ORDINALS = ["", "FIRST", "SECOND", "THIRD", "FOURTH", "FIFTH"];

function parts(date: Date) {
  const get = (options: Intl.DateTimeFormatOptions) =>
    Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...options })
        .formatToParts(date)
        .map((p) => [p.type, p.value]),
    );
  const d = get({ weekday: "short", day: "numeric", month: "short" });
  const t = get({ hour: "numeric", minute: "2-digit", hourCycle: "h12", timeZoneName: "short" });
  const time = `${t.hour}${t.minute === "00" ? "" : `:${t.minute}`}${t.dayPeriod}`.toUpperCase();
  return {
    day: `${d.weekday} ${d.day} ${d.month}`.toUpperCase(), // THU 22 MAY
    time, // 5PM, 5:30PM
    zone: t.timeZoneName, // CEST, CET
  };
}

// "THU 22 MAY, 5PM CEST", or "EVERY FRIDAY, 5PM CEST" for a weekly event.
export function dateLabel(start: Date, rule?: RecurrenceRule | null): string {
  const { day, time, zone } = parts(start);
  const at = `${time} ${zone}`;
  if (!rule) return `${day}, ${at}`;
  const every = rule.interval > 1 ? `EVERY ${rule.interval === 2 ? "OTHER" : rule.interval}` : "EVERY";
  if (rule.frequency === 3) return `${every} ${rule.interval > 1 ? "DAYS" : "DAY"}, ${at}`;
  if (rule.frequency === 2 && rule.by_weekday?.length) {
    const days = rule.by_weekday.map((d) => WEEKDAYS[d]).join(" & ");
    return `${every} ${days}, ${at}`;
  }
  if (rule.frequency === 1 && rule.by_n_weekday?.length) {
    const { n, day: d } = rule.by_n_weekday[0];
    return `${ORDINALS[n] ?? `${n}TH`} ${WEEKDAYS[d]} MONTHLY, ${at}`;
  }
  return `${day}, ${at}`;
}

// Whole calendar days from today to the event, in the event's time zone.
const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, dateStyle: "short" });

export function daysUntil(start: Date, now = new Date()): number {
  const day = (d: Date) => Date.parse(ymd.format(d)); // YYYY-MM-DD, as UTC midnight
  return Math.max(0, Math.round((day(start) - day(now)) / 86_400_000));
}

// Discord descriptions are markdown; the card shows plain text.
function plain(text: string | null | undefined): string {
  return (text ?? "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<a?:\w+:\d+>|<[@#&!]+\d+>/g, "")
    .replace(/[*_~`>|#]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function toEventItem(e: DiscordScheduledEvent, now = new Date()): EventItem {
  const start = new Date(e.scheduled_start_time);
  const invite = new URL(env.NEXT_PUBLIC_DISCORD_URL);
  invite.searchParams.set("event", e.id);
  return {
    id: e.id,
    daysUntil: daysUntil(start, now),
    dateLabel: dateLabel(start, e.recurrence_rule),
    title: e.name.trim(),
    description: plain(e.description),
    registerUrl: invite.href,
  };
}

// A bot can see restricted events. Require Discord to return the same event
// through our public invite, without credentials, before publishing it.
async function publiclyInvited(id: string) {
  const response = await fetch(`${inviteApi}?guild_scheduled_event_id=${id}`, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(3000),
  });
  return response.ok && (await response.json()).guild_scheduled_event?.id === id;
}

// Discord allows one events call per ten seconds, and a build renders pages in several
// processes at once. A refused call waits and asks again; by then the first answer is
// usually in Next's cache. Without this, a refused page is published with no events.
async function fetchEvents(guild: string, token: string) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${API}/guilds/${guild}/scheduled-events`, {
      headers: { Authorization: `Bot ${token}` },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.status !== 429 || attempt === 3) return res;
    const seconds = Number(res.headers.get("retry-after")) || 10;
    await new Promise((resolve) => setTimeout(resolve, Math.min(seconds, 10) * 1000 + 250));
  }
}

// Upcoming events, soonest first. Empty on failure or with no token.
export async function loadDiscordEvents(): Promise<EventItem[]> {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) return [];
  try {
    const guild = process.env.DISCORD_GUILD_ID || (await getDiscordStats())?.guildId;
    if (!guild) return [];
    const res = await fetchEvents(guild, token);
    if (!res.ok) return [];
    const events = (await res.json()) as DiscordScheduledEvent[];
    const now = new Date();
    const upcoming = events
      .filter((e) => e.status === 1 && Date.parse(e.scheduled_start_time) > now.getTime())
      .sort((a, b) => Date.parse(a.scheduled_start_time) - Date.parse(b.scheduled_start_time));
    const items: EventItem[] = [];
    for (const event of upcoming) {
      if (await publiclyInvited(event.id)) items.push(toEventItem(event, now));
      if (items.length === MAX_EVENTS) break;
    }
    return items;
  } catch {
    return [];
  }
}
