import { env } from "@/lib/env";
import { loadDiscordEvents } from "./events-data";
import styles from "./Events.module.css";

export type EventItem = {
  id: string;
  daysUntil: number;
  dateLabel: string;
  title: string;
  description: string;
  registerUrl: string;
};

// The Figma's sample events. Shown only in previews when the server has no
// upcoming Discord events, so the design stays visible; production hides the section.
export const SAMPLE_EVENTS: EventItem[] = [
  {
    id: "ama-lena",
    daysUntil: 6,
    dateLabel: "THU 22 MAY, 5PM CEST",
    title: "AMA with Lena (Founder of Loomly)",
    description:
      "One founder. One thread. All your questions. Learn how Lena grew a bootstrapped B2B tool from $0 to $20K MRR with no paid marketing.",
    registerUrl: env.NEXT_PUBLIC_DISCORD_URL,
  },
  {
    id: "roast-fridays",
    daysUntil: 7,
    dateLabel: "EVERY FRIDAY, 5PM CEST",
    title: "Roast Fridays",
    description:
      "Got a product idea or landing page? Drop it in the thread and get unfiltered, constructive feedback from other founders. Brutal honesty encouraged. Growth guaranteed.",
    registerUrl: env.NEXT_PUBLIC_DISCORD_URL,
  },
];

// Samples show on Vercel preview deploys, in local dev, or with NEXT_PUBLIC_HIFI_SAMPLES=1.
const SHOW_SAMPLES =
  process.env.NEXT_PUBLIC_HIFI_SAMPLES === "1" ||
  process.env.VERCEL_ENV === "preview" ||
  process.env.NODE_ENV === "development";

function Calendar({ days }: { days: number }) {
  if (days === 0) {
    return (
      <div className={styles.calendar} data-today>
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2H0a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5ZM0 4h16v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2Z" />
        </svg>
        <span>Today</span>
      </div>
    );
  }
  return (
    <div className={styles.calendar}>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2H0a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5ZM0 4h16v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2Z" />
      </svg>
      <span>{days}</span>
      {days === 1 ? "day" : "days"} until
    </div>
  );
}

// Upcoming events from the server's Discord scheduled events (revalidated hourly).
export async function Events() {
  const live = await loadDiscordEvents();
  return <EventsList items={live.length || !SHOW_SAMPLES ? live : SAMPLE_EVENTS} />;
}

export function EventsList({ items }: { items: EventItem[] }) {
  if (!items.length) return null;

  return (
    <section id="events" className={styles.events} aria-labelledby="events-title">
      <h2 id="events-title" className="ts-h2">
        Upcoming Events
      </h2>
      {items.map(({ id, daysUntil, dateLabel, title, description, registerUrl }) => (
        <article key={id} className="ts-body">
          <Calendar days={daysUntil} />
          <div className={styles.details}>
            <p className={styles.date}>{dateLabel}</p>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
            <a href={registerUrl} aria-label={`Register for ${title}`}>
              Register
              <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true">
                <path
                  d="m1.2 1.35 5.65 5.65-5.65 5.65"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </article>
      ))}
    </section>
  );
}
