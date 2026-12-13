import { connection } from "next/server";
import styles from "./Events.module.css";

export type EventItem = {
  id: string;
  startsAt: string;
  dateLabel: string;
  title: string;
  description: string;
  registerUrl: string;
};

export const EVENTS: EventItem[] = [];

function Calendar({ days }: { days: number }) {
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

export async function Events({ items = EVENTS }: { items?: EventItem[] }) {
  if (!items.length) return null;

  // Use UTC calendar days, not a rolling 24-hour window or a fixed build date.
  await connection();
  const today = Math.floor(Date.now() / 86_400_000);

  return (
    <section className={styles.events} aria-labelledby="events-title">
      <h2 id="events-title" className="ts-h2">
        Upcoming Events
      </h2>
      {items.map(({ id, startsAt, dateLabel, title, description, registerUrl }) => (
        <article key={id} className="ts-body">
          <Calendar days={Math.max(0, Math.floor(Date.parse(startsAt) / 86_400_000) - today)} />
          <div className={styles.details}>
            <time dateTime={startsAt}>{dateLabel}</time>
            <h3>{title}</h3>
            <p>{description}</p>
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
