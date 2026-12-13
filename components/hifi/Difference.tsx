import Image from "next/image";
import { DifferenceGrid } from "./difference/DifferenceGrid";
import styles from "./Difference.module.css";

const cards = [
  {
    title: "Thread‑Based Discussions",
    description: "Stay focused. Get feedback without the noise. Every reply is a thread, so context stays tight.",
    Illustration: Discussion,
  },
  {
    title: "Builder Channels",
    description: "Every active founder gets a dedicated channel. Post wins, fails, demos — and get signal-rich replies.",
    Illustration: Channels,
  },
  {
    title: "Democratic Invite System",
    description: "You join by vote. Your intro gets judged by peers. If you’re a fit, you’re in. If not, you can try again.",
    Illustration: Invitation,
  },
  {
    title: "Founder Feedback Loops",
    description: "Not just pat-on-the-back praise. Real, constructive critique from founders who’ve been there.",
    Illustration: Feedback,
  },
  {
    title: "Collaboration & Hiring",
    description: "Need a co-founder? Hiring a dev? Launching a beta? Tap into the builder hive.",
    Illustration: Collaboration,
  },
  {
    title: "Active Staff, Active Members",
    description: "No ghost towns here. Mods and mentors help keep the signal strong and culture sharp.",
    Illustration: Members,
  },
];

const fallbackCounts = { online: 1400, members: 21836 };

async function getDiscordCounts() {
  try {
    const response = await fetch(
      "https://discord.com/api/v10/invites/Xrk5m6svGt?with_counts=true",
      { next: { revalidate: 3600 } },
    );
    if (!response.ok) return fallbackCounts;
    const invite = await response.json();
    return {
      online: invite.approximate_presence_count ?? fallbackCounts.online,
      members: invite.approximate_member_count ?? fallbackCounts.members,
    };
  } catch {
    return fallbackCounts;
  }
}

type Counts = typeof fallbackCounts;
type Person = "James" | "louis" | "Ivan" | "Paul" | "Jamie" | "Mark";

function Avatar({ name, size }: { name: Person; size: number }) {
  // Mark and James use the same image fill in the design.
  const file = name === "Mark" ? "james" : name.toLowerCase();
  return (
    <Image
      className={styles.avatar}
      src={`/hifi/difference/avatar-${file}.webp`}
      width={size}
      height={size}
      loading="lazy"
      unoptimized
      alt=""
    />
  );
}

// The Figma's own emoji images, so reactions look the same on every OS.
function Emoji({ file, width, height }: { file: string; width: number; height: number }) {
  return (
    <Image src={`/hifi/difference/${file}`} width={width} height={height} loading="lazy" unoptimized alt="" />
  );
}

function Message({ name, text, className, fire }: {
  name: "James" | "Ivan" | "Paul" | "Mark";
  text: string;
  className: string;
  fire?: boolean;
}) {
  return (
    <div className={`${styles.message} ${className}`}>
      <Avatar name={name} size={name === "James" ? 31 : name === "Mark" ? 22 : 25} />
      <div>
        <b className={styles[name]}>{name}</b>
        <div>{text}</div>
        {fire && (
          <span className={styles.fire}>
            <Emoji file="emoji-fire.webp" width={17} height={12} />8
          </span>
        )}
      </div>
    </div>
  );
}

function Discussion() {
  return (
    <>
      <Message className={styles.question} name="James" text="What’s the best way to find inspiration?" />
      <div className={styles.thread}>
        <div><span>Thread</span> 10+ messages</div>
        <div className={styles.reply}>
          <Avatar name="louis" size={14} />
          <span>louis</span> What do you think about this
        </div>
      </div>
    </>
  );
}

function Channels() {
  return (
    <>
      <Message className={styles.demo} name="Ivan" text="Finished this design for a client. Should I deliveri it?" fire />
      <Message className={styles.praise} name="Paul" text="Looks amazing!" />
    </>
  );
}

function Invitation() {
  return (
    <div className={styles.invite}>
      <div className={styles.applicant}>
        <Avatar name="Jamie" size={23} />
        Jamie <span>wants to join</span>
      </div>
      <div className={styles.intro}>INTRO</div>
      Hi! I’m a software developer and building an AI Application for bank officers.
      <div className={styles.votes}>
        <span><Emoji file="emoji-thumbs-up.webp" width={16} height={17} />4</span>
        <span><Emoji file="emoji-thumbs-down.webp" width={16} height={17} />1</span>
      </div>
    </div>
  );
}

function Feedback() {
  return (
    <>
      <Message className={styles.request} name="Ivan" text="How can I improve the UX?" />
      <Message className={styles.critique} name="Paul" text="Try to separate each field to give more space" />
    </>
  );
}

// Figma format "470 online members". The member list shows the live online count;
// the Collaboration vignette keeps the Figma's sample "309" as drawn.
function MemberCount({ count }: { count: number }) {
  return (
    <div className={styles.count}>
      <b>{count.toLocaleString("en-US")}</b> online members
    </div>
  );
}

function Collaboration() {
  return (
    <>
      <MemberCount count={309} />
      <div className={styles.channel}>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.8 3.2c4-1 6.4.5 8.2 2.3l1.6 1.6-.6 1.2 2.1 2.1-3.6 3.6-2.1-2.1-1.3.6-5-5 1.1-1.3C10.8 5 9 4.9 7 5.3c.7-.9 2.9-1.7 4.8-2.1ZM10.6 9l3.6 3.6-9.1 9.5a1.6 1.6 0 0 1-2.2 0L1 20.2a1.6 1.6 0 0 1 0-2.2Z" />
        </svg>
        <div># builders</div>
      </div>
      <Message className={styles.hiring} name="Mark" text="Looking for a Framer developer!" />
    </>
  );
}

// The Figma's first member avatar is Krusty the Clown (a trademarked character), so that
// row uses another illustration avatar until the owner decides; the second is the Figma's own.
const memberRows = [
  { key: "member-1", file: "avatar-paul.webp" },
  { key: "member-2", file: "avatar-member-2.webp" },
];

function Members({ online }: Counts) {
  return (
    <div className={styles.members}>
      <MemberCount count={online} />
      {memberRows.map(({ key, file }) => (
        <div className={styles.member} key={key}>
          <span>
            <Image
              className={styles.avatar}
              src={`/hifi/difference/${file}`}
              width={40}
              height={40}
              loading="lazy"
              unoptimized
              alt=""
            />
          </span>
          User
        </div>
      ))}
    </div>
  );
}

export async function Difference() {
  const counts = await getDiscordCounts();
  return (
    <section id="difference" aria-labelledby="difference-title" className={styles.section}>
      <h2 id="difference-title" className="ts-h2">What Makes Us Different</h2>
      <DifferenceGrid>
        {cards.map(({ title, description, Illustration }) => (
          <article className={styles.card} key={title}>
            <div className={styles.vignette} aria-hidden="true">
              <div className={styles.scene}><Illustration {...counts} /></div>
            </div>
            <h3 className="ts-card-title">{title}</h3>
            <p className="ts-body">{description}</p>
          </article>
        ))}
      </DifferenceGrid>
    </section>
  );
}
