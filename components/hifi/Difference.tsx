import { OnlineLabel } from "./DiscordScene";
import Image from "next/image";
import { getDiscordStats } from "./discordStats";
import { DifferenceGrid } from "./difference/DifferenceGrid";
import styles from "./Difference.module.css";
import { Words } from "./motion/Words";

const cards = [
  {
    title: "Thread‑Based Discussions",
    description: "Stay focused. Get feedback without the noise. Every reply is a thread, so context stays tight.",
    Illustration: Discussion,
  },
  {
    title: "Builder Channels",
    description: "Once you’re in, ask for a channel of your own. Post wins, fails and demos as you go.",
    Illustration: Channels,
  },
  {
    title: "Every Intro Gets an Answer",
    description: "You join by intro. A moderator decides and the answer comes by DM. If it’s a no, you can try again.",
    Illustration: Invitation,
  },
  {
    title: "Founder Feedback Loops",
    description: "Not just pat-on-the-back praise. Real, constructive critique from founders who’ve been there.",
    Illustration: Feedback,
  },
  {
    title: "No Cold DMs",
    description: "Unsolicited DMs get people banned, and self-promotion stays in the builder channels.",
    Illustration: Permission,
  },
  {
    title: "Run by Builders",
    description: "The people who run the server have built products here too, and they keep the main chat on topic.",
    Illustration: Members,
  },
];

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
        <div><span aria-hidden="true" /> 10+ messages</div>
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
      <Message className={styles.demo} name="Ivan" text="Finished this design for a client. Should I deliver it?" fire />
      <Message className={styles.praise} name="Paul" text="Looks amazing!" />
    </>
  );
}

function Invitation() {
  return (
    <div className={styles.invite}>
      <div className={styles.applicant}>
        <Avatar name="Jamie" size={18} />
        Jamie <span>I’m building a tool…</span>
      </div>
      <div className={styles.welcome}>
        <Image src="/hifi/hero/globe.svg" width={27} height={27} alt="" />
        <div>
          <b>Tech Startups</b>
          <div>You’re in! Welcome, <span>@Jamie</span></div>
        </div>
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

function Permission() {
  return (
    <>
      <div className={styles.channel}>
        <Image src="/hifi/hero/majesticons--chat.svg" width={16} height={16} alt="" />
        # main
      </div>
      <Message className={styles.ask} name="Mark" text="Can I DM you my notes?" />
      <Message className={styles.consent} name="Paul" text="Yes, please!" />
    </>
  );
}

const moderators = [
  { name: "Alper", product: "GoodWatch", avatar: "alper" },
  { name: "Will", product: "DoThisTask.AI", avatar: "member-2" },
  { name: "Lost", product: "Artasaka", avatar: "member-3" },
];

function Members({ online }: { online?: number }) {
  return (
    <div className={styles.members}>
      <div className={styles.count}>
        <OnlineLabel count={online} />
      </div>
      {moderators.map(({ name, product, avatar }) => (
        <div className={styles.member} key={name}>
          <Image
            className={styles.avatar}
            src={`/hifi/hero/${avatar}.webp`}
            width={27}
            height={27}
            unoptimized
            alt=""
          />
          {name}
          <span>{product}</span>
        </div>
      ))}
    </div>
  );
}

export async function Difference() {
  const stats = await getDiscordStats();
  return (
    <section id="difference" aria-labelledby="difference-title" className={styles.section}>
      <h2 id="difference-title" className="ts-h2" data-reveal="words"><Words text="What Makes Us Different" /></h2>
      <DifferenceGrid>
        {cards.map(({ title, description, Illustration }) => (
          <article className={styles.card} key={title} data-reveal="rise">
            <div className={styles.vignette} aria-hidden="true">
              <div className={styles.scene}><Illustration online={stats?.online} /></div>
            </div>
            <h3 className="ts-card-title">{title}</h3>
            <p className="ts-body">{description}</p>
          </article>
        ))}
      </DifferenceGrid>
    </section>
  );
}
