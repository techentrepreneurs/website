import Image from "next/image";
import { ReviewPanel } from "./governance-vote";
import styles from "./Governance.module.css";
import { Words } from "./motion/Words";

const INTRO = "A moderator decides on every intro. Most people hear back within a few days.";
const STEPS = [
  ["Join the server", "for free on Discord"],
  ["Submit your intro", "with your LinkedIn"],
  ["Check your DMs", "for a moderator’s reply"],
  ["If it’s a yes", "the whole server opens"],
] as const;

const APPLICANTS = [
  {
    name: "Jamie",
    avatar: "jamie",
    intro: "I’m building a tool that helps loan officers spot gaps in mortgage applications…",
    status: "approved",
    reply: "You’re in!",
  },
  {
    name: "Trader123",
    avatar: "trader",
    intro: "Want my top crypto picks? Sign up for my trading course…",
    status: "rejected",
    reply: "Not approved",
  },
  {
    name: "Igor",
    avatar: "igor",
    intro: "I’m a designer building a tool that turns Figma files into landing pages…",
    status: "pending",
    reply: "In review",
  },
] as const;

function Badge({ status }: { status: (typeof APPLICANTS)[number]["status"] }) {
  return (
    <span className={styles.badge}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {status === "approved" && <path d="M4 12.4 6 10.4 10 14.4 18 6.4 20 8.4 10 18.4Z" />}
        {status === "rejected" && (
          <path
            d="m7 7 10 10M17 7 7 17"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
        {status === "pending" && (
          <path
            fillRule="evenodd"
            d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5a1 1 0 0 1 2 0v4.5l2.6 1.7a1 1 0 0 1-1.2 1.6l-3-2A1 1 0 0 1 11 12Z"
          />
        )}
      </svg>
    </span>
  );
}

export function Governance() {
  return (
    <section id="community" className={styles.community} aria-labelledby="community-title" data-reveal="frame">
      <header id="governance">
        <h2 id="community-title" className="ts-display" data-reveal="words">
          <Words text="How to Join the Server" />
        </h2>
        <p className="ts-body" data-reveal="lift" data-reveal-delay="250">{INTRO}</p>
      </header>
      <ReviewPanel>
        {APPLICANTS.map(({ name, avatar, intro, status, reply }) => (
          <article key={name} className={styles.member} data-status={status}>
            <h3>
              <Image
                src={`/hifi/governance/${avatar}.webp`}
                width={25}
                height={25}
                unoptimized
                alt=""
              />
              {name} <span>wants to join</span>
            </h3>
            <p className={styles.label}>INTRO</p>
            <p>{intro}</p>
            <div className={styles.reply}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                {status === "pending" ? (
                  <>
                    <circle cx="3" cy="8" r="1.5" />
                    <circle cx="8" cy="8" r="1.5" />
                    <circle cx="13" cy="8" r="1.5" />
                  </>
                ) : (
                  <path d="M1 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7l-4 3v-3a2 2 0 0 1-2-2Z" />
                )}
              </svg>
              {reply}
            </div>
            <Badge status={status} />
          </article>
        ))}
      </ReviewPanel>
      <ol className={styles.steps}>
        {STEPS.map(([title, detail], i) => (
          <li key={title} data-reveal="step" data-reveal-delay={String(i * 140)}>
            <span className={styles.number} aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h3>{title}</h3>
              <p className="ts-body">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
