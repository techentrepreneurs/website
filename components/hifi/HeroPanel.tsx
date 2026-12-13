import Image from "next/image";
import { HeroMotion } from "./HeroMotion";
import styles from "./Hero.module.css";

const channels = [
  ["main-chat", "majesticons--chat"],
  ["tech-startups", "streamline--startup-solid"],
  ["hackathon", "ant-design--code-filled"],
  ["useful-resources", "tabler--file-filled"],
];

function ServerRail() {
  return (
    <div className={styles.rail}>
      <div className={styles.discord}><span>1</span></div>
      <div>
        <svg width="21" height="21" viewBox="0 0 21 21" fill="#5865ff">
          <path d="M0 21 9 2Q10 0 12 0h7l-1 15h-5l.5-10-3.9 9H13l-1 2H8.7l-2 5Z" />
          <circle cx="16" cy="18.5" r="2.5" />
        </svg>
      </div>
      <div className={styles.globe}>
        <span>
          <svg width="11" height="9" viewBox="0 0 11 9" fill="white">
            <rect width="11" height="7" rx="1" />
            <path d="M4 7h3v1h1v1H3V8h1Z" />
          </svg>
        </span>
      </div>
      <div>
        <svg width="25" height="23" viewBox="0 0 25 23" fill="#f34d40">
          <path d="M9.5 0h6C16 4 20 8 25 11l-3.5 5L15 10v12H9.5V10l-6 6L0 11C5 8 9 4 9.5 0Z" />
        </svg>
      </div>
      <div>
        <svg width="15" height="23" viewBox="0 0 15 23" fill="none" strokeWidth="2.6" stroke="#343972">
          <path d="M11 7V4a2.6 2.6 0 0 0-5.2 0v7a2.6 2.6 0 0 0 5.2 0V9M2 9v2q0 8 9 7M9 18v3M6 21h6" />
        </svg>
      </div>
      <div className={styles.phi}>
        <svg width="22" height="31" viewBox="0 0 22 31" fill="white">
          <path fillRule="evenodd" d="M11 5a10 10 0 1 0 0 20 10 10 0 1 0 0-20M11 6q6 0 6 9t-6 9-6-9 6-9" />
          <path fill="#89dcff" d="M10 0h2v31h-2z" />
        </svg>
      </div>
    </div>
  );
}

function Message() {
  return (
    <div className={styles.message}>
      <Image className={styles.avatar} src="/hifi/hero/alper.webp" width={33} height={33} priority unoptimized alt="" />
      <div className={styles.conversation}>
        <strong>Alper</strong>
        <p>If I would start a Youtube channel to talk about technical challenges, database benchmarks etc.- would you be interested to check it out?</p>
        <div className={styles.reaction}>
          <Image src="/hifi/hero/eyes.webp" width={18} height={13} priority unoptimized alt="" />
          3
        </div>
        <div className={styles.thread}>
          <b>Alper the Content Creator</b>
          <div className={styles.reply}>
            <Image src="/hifi/hero/idan.webp" width={12} height={12} priority unoptimized alt="" />
            <span>idan</span>
            <p>I would definitely watch that man.</p>
            <span>2h ago</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function OnlineMembers({ count }: { count: string | null }) {
  return (
    <div className={styles.members}>
      <div className={styles.online}>
        {count ? <><strong>{count}</strong> online members</> : "online members"}
      </div>
      <div className={styles.people}>
        {[1, 2, 3, 4].map((id) => (
          <div className={styles.member} key={id}>
            <Image src={`/hifi/hero/member-${id}.webp`} width={40} height={40} priority unoptimized alt="" />
            <span>User</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroPanel({ online }: { online: number | null }) {
  const count = online?.toLocaleString("en-US") ?? null;

  return (
    <>
      {count && <span className="sr-only">{count} members online on Discord</span>}
      <div className={styles.scene} aria-hidden="true">
        <HeroMotion>
          <div className={styles.panel}>
            <ServerRail />
            <OnlineMembers count={count} />
            <Message />
            <div className={styles.channels}>
              {channels.map(([name, icon]) => (
                <div className={styles.channel} key={name}>
                  <span className={styles.icon} style={{ maskImage: `url(/hifi/hero/${icon}.svg)` }} />
                  <span><span>#</span> {name}</span>
                </div>
              ))}
            </div>
          </div>
        </HeroMotion>
      </div>
    </>
  );
}
