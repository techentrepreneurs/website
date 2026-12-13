import { env } from "@/lib/env";
import { getDiscordStats } from "./discordStats";
import shared from "./Builders.module.css";
import styles from "./BuildInPublic.module.css";

function Art({ file, width, height = width }: { file: string; width: number; height?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="" width={width} height={height} loading="lazy" src={"/hifi/builders/" + file + ".webp"} />
  );
}

function ReactionPill() {
  return (
    <div className={styles.reaction}>
      <Art file="content-creator-icon" width={20} height={15} />3
    </div>
  );
}

function ThreadCard() {
  return (
    <div className={styles.thread}>
      <strong>Alper the Content Creator</strong>
      <div>
        <Art file="idan-avatar" width={13} />
        <b>idan</b>
        <span>I would definitely watch that man.</span>
        <span>2h ago</span>
      </div>
    </div>
  );
}

function MessageBubble() {
  return (
    <div className={styles.bubble}>
      <Art file="alper-avatar" width={37} />
      <div>
        <strong>Alper</strong>
        <p>If I would start a Youtube channel to talk about technical challenges, database benchmarks etc.- would you be interested to check it out?</p>
        <ReactionPill />
        <ThreadCard />
      </div>
    </div>
  );
}

function ServerRail() {
  return (
    <div className={styles.rail} aria-hidden="true">
      <div className={styles.discord}><span>1</span></div>
      <div>
        <svg width="2.38em" height="2.38em" viewBox="0 0 21 21" fill="#5865ff">
          <path d="M0 21 9 2Q10 0 12 0h7l-1 15h-5l.5-10-3.9 9H13l-1 2H8.7l-2 5Z" />
          <circle cx="16" cy="18.5" r="2.5" />
        </svg>
      </div>
      <div className={styles.globe}>
        <span>
          <svg width="1.24em" height="1.02em" viewBox="0 0 11 9" fill="white">
            <rect width="11" height="7" rx="1" />
            <path d="M4 7h3v1h1v1H3V8h1Z" />
          </svg>
        </span>
      </div>
      <div>
        <svg width="2.83em" height="2.60em" viewBox="0 0 25 23" fill="#f34d40">
          <path d="M9.5 0h6C16 4 20 8 25 11l-3.5 5L15 10v12H9.5V10l-6 6L0 11C5 8 9 4 9.5 0Z" />
        </svg>
      </div>
      <div>
        <svg width="1.70em" height="2.60em" viewBox="0 0 15 23" fill="none" strokeWidth="2.6" stroke="#343972">
          <path d="M11 7V4a2.6 2.6 0 0 0-5.2 0v7a2.6 2.6 0 0 0 5.2 0V9M2 9v2q0 8 9 7M9 18v3M6 21h6" />
        </svg>
      </div>
      <div className={styles.phi}>
        <svg width="2.49em" height="3.51em" viewBox="0 0 22 31" fill="white">
          <path fillRule="evenodd" d="M11 5a10 10 0 1 0 0 20 10 10 0 1 0 0-20M11 6q6 0 6 9t-6 9-6-9 6-9" />
          <path fill="#89dcff" d="M10 0h2v31h-2z" />
        </svg>
      </div>
    </div>
  );
}

function ChannelTiles() {
  const channels = [
    ["main-chat", "majesticons--chat"],
    ["tech-startups", "streamline--startup-solid"],
    ["hackathon", "ant-design--code-filled"],
    ["useful-resources", "tabler--file-filled"],
  ];
  return (
    <div className={styles.channels}>
      {channels.map(([name, icon]) => (
        <div key={name}>
          <i style={{ maskImage: "url(/hifi/builders/" + icon + ".svg)" }} />
          <span># {name}</span>
        </div>
      ))}
    </div>
  );
}

function OnlinePill({ count }: { count: number | null }) {
  return (
    <div className={styles.online}>
      <span>{count === null ? "Online members" : <><strong>{count.toLocaleString("en-US")}</strong> online members</>}</span>
    </div>
  );
}

function MemberRow({ avatar }: { avatar: string }) {
  return (
    <div className={styles.member}>
      <span><Art file={"member-avatar-" + avatar} width={44} /></span>
      <span>User</span>
    </div>
  );
}

export async function BuildInPublic() {
  const stats = await getDiscordStats();
  return (
    <section id="build-in-public" className={styles.band} aria-labelledby="build-title">
      <div className={styles.frame}>
        <div className={styles.heading}>
          <h2 id="build-title" className="ts-display">Build in public.<br />With people who actually get it.</h2>
          <a href={env.NEXT_PUBLIC_DISCORD_URL} className={shared.button} target="_blank" rel="noopener noreferrer">Join now</a>
        </div>
        <div className={styles.window}>
          <ServerRail />
          <div aria-hidden="true">
            <div className={styles.conversation}>
              <MessageBubble />
              <MessageBubble />
            </div>
            <ChannelTiles />
          </div>
          <div className={styles.members}>
            <OnlinePill count={stats?.online ?? null} />
            <div aria-hidden="true">
              <MemberRow avatar="main" />
              <MemberRow avatar="variant1" />
              <MemberRow avatar="variant2" />
              <MemberRow avatar="variant3" />
              <MemberRow avatar="main" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
