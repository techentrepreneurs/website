import Image from "next/image";
import styles from "./Difference.module.css";
import { Words } from "./motion/Words";

const cards = [
  {
    title: "A Channel of Your Own",
    description: "Ask for a channel where people can follow your project.",
    Illustration: Channel,
  },
  {
    title: "Feedback From Builders",
    description: "Ask in #main. Replies stay together in a thread under your question.",
    Illustration: Thread,
  },
  {
    title: "Run by Builders",
    description: "Several of the people who run the server build their own products.",
    Illustration: Moderator,
  },
  {
    title: "Every Intro Gets Read",
    description: "Nobody new can read #main until a moderator approves their intro.",
    Illustration: Audience,
  },
  {
    title: "No Pitches in Main",
    description: "No job ads in #main. Promote your work only in builder channels.",
    Illustration: Main,
  },
  {
    title: "No Cold DMs",
    description: "The server rules say people must ask before they message you.",
    Illustration: Permission,
  },
];

const avatars = { James: "avatar-james", Paul: "avatar-paul", Jamie: "jamie" };
type Person = keyof typeof avatars;

function Avatar({ name, size = 36 }: { name: Person; size?: number }) {
  return (
    <Image
      className={styles.avatar}
      src={`/hifi/difference/${avatars[name]}.webp`}
      width={size}
      height={size}
      unoptimized
      alt=""
    />
  );
}

function Message({ name, text }: { name: Person; text: string }) {
  return (
    <div className={styles.message}>
      <Avatar name={name} />
      <div><b className={styles[name]}>{name}</b>{text}</div>
    </div>
  );
}

function Audience() {
  return (
    <div className={styles.audience}>
      <div className={styles.room}>
        <strong>main</strong>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M4 7V5a4 4 0 0 1 8 0v2h-2V5a2 2 0 1 0-4 0v2Z" />
          <rect x="2" y="6" width="12" height="9" rx="2" />
        </svg>
      </div>
      <div className={styles.people}>
        <Avatar name="James" size={58} />
        <Avatar name="Jamie" size={72} />
        <Avatar name="Paul" size={58} />
      </div>
      <div className={styles.approved}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 1 22 5v6q0 7-10 12Q2 18 2 11V5Z" />
          <path d="m7.5 11.5 3 3 6-6" stroke="#16351f" strokeWidth="2.5" fill="none" />
        </svg>
        Intros approved
      </div>
    </div>
  );
}

function Channel() {
  return (
    <div className={styles.channels}>
      <div className={styles.sidebar}>
        <span>builder-updates</span>
        <span>be-a-builder</span>
        <span className={styles.selected}>jamie</span>
      </div>
      <div className={styles.front}>
        <Message name="Jamie" text="My editor works offline!" />
      </div>
    </div>
  );
}

function Thread() {
  return (
    <div className={styles.discussion}>
      <Message name="James" text="Sign up before the demo?" />
      <div className={styles.front}>
        <div className={styles.thread}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 3 6 21M17 3l-1.5 8M3 9h18M2 15h8M12 13h10v7h-6l-4 3z" />
          </svg>
          Thread
        </div>
        <Message name="Paul" text="Let me try it first." />
      </div>
    </div>
  );
}

function Main() {
  return (
    <div className={styles.main}>
      <strong>main</strong>
      <div className={styles.rules}>
        <span>Product questions</span>
        <span>Sales pitches</span>
        <span>Job posts</span>
      </div>
    </div>
  );
}

function Permission() {
  return (
    <div className={styles.permission}>
      <strong>main</strong>
      <Message name="Jamie" text="Can I DM you a mockup?" />
      <div className={styles.front}>
        <Message name="James" text="Yes, please!" />
      </div>
    </div>
  );
}

function Moderator() {
  return (
    <div className={styles.profile}>
      <div className={styles.role}>
        <Avatar name="Paul" size={54} />
        <div><b className={styles.Paul}>Paul</b><span>Moderator</span></div>
      </div>
      <div className={styles.update}>
        <strong>builder-updates</strong>
        I built a focus timer.
        <svg className={styles.timer} width="68" height="68" viewBox="0 0 68 68" fill="none">
          <circle cx="34" cy="34" r="29" stroke="white" strokeOpacity=".12" strokeWidth="5" />
          <circle cx="34" cy="34" r="29" stroke="currentColor" strokeWidth="5" strokeLinecap="round"
            strokeDasharray="129 183" transform="rotate(-90 34 34)" />
          <path d="M34 14v20l-12 7" stroke="white" strokeLinecap="round" strokeWidth="3" />
          <circle cx="34" cy="34" r="3.5" fill="white" />
        </svg>
      </div>
    </div>
  );
}

export function Difference() {
  return (
    <section id="difference" aria-labelledby="difference-title" className={styles.section}>
      <h2 id="difference-title" className="ts-h2" data-reveal="words"><Words text="What Makes Us Different" /></h2>
      <div className={styles.grid}>
        {cards.map(({ title, description, Illustration }) => (
          <article className={styles.card} key={title} data-reveal="rise">
            <div className={styles.vignette} aria-hidden="true">
              <div className={styles.scene}><Illustration /></div>
            </div>
            <h3 className="ts-card-title">{title}</h3>
            <p className="ts-body">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
