import Image from "next/image";
import { env } from "@/lib/env";
import styles from "./InsideServer.module.css";

const copy = {
  membership: "We review introductions.",
  builders: "Each builder has a channel. Every project, in progress.",
  conversation: "Focused convos. Real feedback. Every day.",
};

async function getDiscordStats(): Promise<{ members: number; online: number } | null> {
  try {
    const code = new URL(env.NEXT_PUBLIC_DISCORD_URL).pathname.split("/").filter(Boolean).pop();
    if (!code) return null;

    const response = await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`, {
      next: { revalidate: 1200 },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;

    const { approximate_member_count: members, approximate_presence_count: online } = await response.json();
    return Number.isInteger(members) && Number.isInteger(online) ? { members, online } : null;
  } catch {
    return null;
  }
}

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
                User
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={styles.count}><span>{count ?? "Members"}</span></div>
    </>
  );
}

function Builders({ online }: { online?: string }) {
  return (
    <>
      <div className={styles.online}>
        <span>{online && <strong>{online} </strong>}online members</span>
      </div>
      <div className={styles.message}>
        <Icon name="mark" size={19} />
        <div>
          <strong>Mark</strong>
          Just finished the MVP. What do you guys think?
          <span className={styles.reaction}><Icon name="fire" size={11} />3</span>
        </div>
      </div>
      <div className={styles.channel}>
        <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor">
          <path d="M2 5.7C4.1 1.1 9.6.6 14.1 3.7l3.5 2.6c.5.4.5 1.1.9 1.4.6.4 1.3-.2 2 .3l2.1 1.6c.6.5.7 1.1.2 1.7l-2 2.6c-.4.6-1.1.7-1.7.2L17 12.5c-.6-.4-.3-1.3-.9-1.7-.6-.5-1.4.1-2-.3L10 7.4C8.5 5.8 6.1 5 3.2 6.7 2.4 7.2 1.6 6.6 2 5.7Zm7.7 2.8 4.1 3.1-9 11.1c-.5.6-1.3.7-1.9.2L.8 21.3c-.5-.4-.6-1.3-.1-1.9Z" />
        </svg>
        <span><b>#</b> builders</span>
      </div>
    </>
  );
}

function Threads() {
  return (
    <>
      {["louis", "ivan", "mark"].map((author) => (
        <div className={styles.thread} key={author}>
          <strong>What’s the best way to find inspiration?</strong>
          <div>
            {author === "ivan" ? <i /> : <Icon name={author === "mark" ? "reply" : author} size={12} />}
            <span>{author}</span>What do you think{author === "mark" && " about this?"}
          </div>
        </div>
      ))}
    </>
  );
}

export async function InsideServer() {
  const stats = await getDiscordStats();
  const members = stats?.members.toLocaleString("en-US");
  const online = stats?.online.toLocaleString("en-US");
  const cards = [
    {
      title: members ? `${members} members` : "Our community",
      line: copy.membership,
      art: <Members count={members} />,
    },
    {
      title: "Active builders",
      line: copy.builders,
      art: <Builders online={online} />,
      description: online ? `${online} online members` : undefined,
    },
    {
      title: "High-quality conversation",
      line: copy.conversation,
      art: <Threads />,
    },
  ];

  return (
    <section id="features" className={styles.section}>
      <h2 className="ts-h2">Inside the server</h2>
      <div className={styles.cards}>
        {cards.map(({ title, line, art, description }) => (
          <article key={title} className={styles.card}>
            <div className={styles.art} aria-hidden="true">
              <div className={styles.scene}>{art}</div>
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
