import Image from "next/image";
import { VotePanel } from "./governance-vote";
import styles from "./Governance.module.css";
import { Words } from "./motion/Words";

// Figma text, verbatim (one-to-one clone). Change here before production if needed.
const INTRO = "Every member is voted in by the community — no mods, no gatekeeping. Just peers.";
const STEPS = [
  ["Submit Intro", "On Discord"],
  ["Auto Posted", "to #introductions"],
  [
    "Members react",
    <>
      with <Thumb up decorative /> Yes or <Thumb decorative /> No
    </>,
  ],
  ["Hit +4 votes", "To get access"],
] as const;

const MEMBERS = [
  {
    name: "Jamie",
    avatar: "jamie",
    intro: "Hi! I’m a software developer and building an AI Application for bank officers.",
    status: "approved",
    yes: 4,
    no: 1,
  },
  {
    name: "Trader123",
    avatar: "trader",
    intro: "Need trading and crypto guidance? Join my course",
    status: "rejected",
    yes: 1,
    no: 4,
  },
  {
    name: "Igor",
    avatar: "igor",
    intro: "Hello! I’m a designer and I’m building a landing page development application.",
    status: "pending",
    yes: 2,
    no: 0,
  },
] as const;

function Thumb({ up = false, decorative = false }: { up?: boolean; decorative?: boolean }) {
  return (
    <Image
      className={styles.thumb}
      src={up ? "/hifi/governance/thumbs-up.webp" : "/hifi/governance/thumbs-down.webp"}
      alt={decorative ? "" : up ? "Yes votes" : "No votes"}
      width={24}
      height={18}
      unoptimized
    />
  );
}

function Reaction({ up, count, active }: { up?: boolean; count: number; active: boolean }) {
  return (
    <span className={styles.reaction} data-active={active}>
      <Thumb up={up} />
      <span className={styles.count}>
        {active && <span aria-hidden="true">{count - 1}</span>}
        <span>{count}</span>
      </span>
    </span>
  );
}

function Badge({ status }: { status: (typeof MEMBERS)[number]["status"] }) {
  return (
    <span className={styles.badge} role="img" aria-label={status}>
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
          <Words text="Governance by Community" />
        </h2>
        <p className="ts-body" data-reveal="lift" data-reveal-delay="250">{INTRO}</p>
      </header>
      <VotePanel>
        {MEMBERS.map(({ name, avatar, intro, status, yes, no }) => (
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
            <div className={styles.reactions}>
              <Reaction up count={yes} active={status !== "rejected"} />
              <Reaction count={no} active={status === "rejected"} />
            </div>
            <Badge status={status} />
          </article>
        ))}
      </VotePanel>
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
