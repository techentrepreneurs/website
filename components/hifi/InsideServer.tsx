import { OnlineLabel } from "./DiscordScene";
import Image from "next/image";
import { showSamples } from "@/lib/hifi/samples";
import { getDiscordStats } from "./discordStats";
import styles from "./InsideServer.module.css";
import { Words } from "./motion/Words";

const copy = {
  members: {
    title: (count?: string) => count ? `${count} members` : "Members",
    line: "Curated by vote",
    user: "User",
  },
  builders: {
    title: showSamples ? "300+ Active Builders" : "Active Builders",
    line: "Each builder has a channel. Every project, in progress.",
    online: "online members",
    channel: "builders",
    author: "Mark",
    message: "Just finished the MVP. What do you guys think?",
    reaction: "3",
  },
  threads: {
    title: showSamples ? "1200+ Weekly Threads" : "Weekly Threads",
    line: "Focused convos. Real feedback. Every day.",
    question: "What’s the best way to find inspiration?",
    time: "2h ago",
    replies: [
      { author: "louis", message: "What do you think" },
      { author: "ivan", message: "What do you think" },
      { author: "mark", message: "What do you think about this?" },
      { author: "idan", topic: "Alper the Content Creator", message: "I would definitely watch that man." },
    ],
  },
};

function Icon({ name, size }: { name: string; size: number }) {
  return (
    <Image
      src={`/hifi/inside/${name}.webp`}
      width={size}
      height={name === "fire" ? 8 : size}
      sizes={`${size}px`}
      alt=""
      unoptimized
    />
  );
}

function Members({ count }: { count?: string }) {
  return (
    <>
      <div className={styles.wall}>
        {["left", "middle", "right", "near", "far"].map((column) => (
          <div key={column} className={styles.column}>
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className={styles.user}>
                <span><Icon name={`member-${index % 4}`} size={22} /></span>
                {copy.members.user}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={styles.count}><span>{count ?? "Members"}</span></div>
    </>
  );
}

function Builders({ online }: { online?: number }) {
  return (
    <>
      <div className={styles.online}>
        <OnlineLabel count={online} />
      </div>
      <div className={styles.message}>
        <Icon name="mark" size={19} />
        <div>
          <strong>{copy.builders.author}</strong>
          {copy.builders.message}
          <span className={styles.reaction}><Icon name="fire" size={11} />{copy.builders.reaction}</span>
        </div>
      </div>
      <div className={styles.channel}>
        <svg viewBox="0 0 512 512" width="23" height="23" fill="currentColor">
          <path d="m280.16 242.79l-26.11-26.12a32 32 0 0 0-45.14-.12L27.38 384.08c-6.61 6.23-10.95 14.17-11.35 23.06a32.1 32.1 0 0 0 9.21 23.94l39 39.43a.5.5 0 0 0 .07.07A32.3 32.3 0 0 0 87 480h1.18c8.89-.33 16.85-4.5 23.17-11.17l168.7-180.7a32 32 0 0 0 .11-45.34M490 190l-.31-.31l-34.27-33.92a21.46 21.46 0 0 0-15.28-6.26a21.9 21.9 0 0 0-12.79 4.14c0-.43.06-.85.09-1.22c.45-6.5 1.15-16.32-5.2-25.22a258 258 0 0 0-24.8-28.74a.6.6 0 0 0-.08-.08c-13.32-13.12-42.31-37.83-86.72-55.94A139.6 139.6 0 0 0 257.56 32C226 32 202 46.24 192.81 54.68a120 120 0 0 0-14.18 16.22a16 16 0 0 0 18.65 24.34a75 75 0 0 1 8.58-2.63a63.5 63.5 0 0 1 18.45-1.15c13.19 1.09 28.79 7.64 35.69 13.09c11.7 9.41 17.33 22.09 18.26 41.09c.18 3.82-7.72 18.14-20 34.48a16 16 0 0 0 1.45 21l34.41 34.41a16 16 0 0 0 22 .62c9.73-8.69 24.55-21.79 29.73-25c7.69-4.73 13.19-5.64 14.7-5.8a19.2 19.2 0 0 1 11.29 2.38a1.24 1.24 0 0 1-.31.95l-1.82 1.73l-.3.28a21.52 21.52 0 0 0 .05 30.54l34.26 33.91a21.45 21.45 0 0 0 15.28 6.25a21.7 21.7 0 0 0 15.22-6.2l55.5-54.82c.19-.19.38-.39.56-.59A21.87 21.87 0 0 0 490 190" />
        </svg>
        <span><b>#</b> {copy.builders.channel}</span>
      </div>
    </>
  );
}

function Threads() {
  return (
    <>
      {copy.threads.replies.map(({ author, message, topic }) => (
        <div className={styles.thread} key={author}>
          <strong>{topic ?? copy.threads.question}</strong>
          <div>
            {author === "ivan" ? <i /> : <Icon name={author === "mark" ? "reply" : "louis"} size={12} />}
            <span>{author}</span>{message}
            <small>{copy.threads.time}</small>
          </div>
        </div>
      ))}
    </>
  );
}

export async function InsideServer() {
  const stats = await getDiscordStats();
  const members = stats?.members;
  const online = stats?.online.toLocaleString("en-US");
  const cards = [
    {
      title: copy.members.title(members),
      line: copy.members.line,
      art: <Members count={members} />,
    },
    {
      title: copy.builders.title,
      line: copy.builders.line,
      art: <Builders online={stats?.online} />,
      description: online ? `${online} ${copy.builders.online}` : undefined,
    },
    {
      title: copy.threads.title,
      line: copy.threads.line,
      art: <Threads />,
    },
  ];

  return (
    <section id="features" className={styles.section}>
      <h2 id="inside" className="ts-h2" data-reveal="words"><Words text="Inside the server" /></h2>
      <div className={styles.cards}>
        {cards.map(({ title, line, art, description }) => (
          <article key={title} className={styles.card} data-reveal="rise">
            <div className={styles.art} aria-hidden="true" data-reveal-stage>
              <div className={styles.scene} data-reveal="settle" data-reveal-delay="140">{art}</div>
            </div>
            <div>
              <h3 className="ts-card-title">{title}</h3>
              {description && <span className="sr-only">{description}</span>}
              <p className="ts-body">{line}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
