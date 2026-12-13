import Image from "next/image";
import { HeroMotion } from "./HeroMotion";
import styles from "./Hero.module.css";

const channels = [
  ["main-chat", "M12 2a10 10 0 1 1-4.5 18.9L3 22l.9-4.8A10 10 0 0 1 12 2Z"],
  ["tech-startups", "M23.7.3C17-.1 12 2 8.6 7L4 6.7 0 10.8l6.3 1.4 5.5 5.5 1.4 6.3 4.1-4-.3-4.6C22 12 24.1 7 23.7.3ZM18 6a2.4 2.4 0 1 1-3.4 3.4A2.4 2.4 0 0 1 18 6ZM5.4 15C2 15 1 18 .6 23.4 6 23 9 22 9 18.6Z"],
  ["hackathon", "M2 3h20v18H2zM6 8l3.7 3.7L6 15.4l1.4 1.4 5.1-5.1-5.1-5.1ZM13 15v2h5v-2Z"],
  ["useful-resources", "M4 4a2 2 0 0 1 2-2h7v6a2 2 0 0 0 2 2h5v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM15 2.6l4.5 5.3H15Z"],
];

function Message() {
  return (
    <div className={styles.message}>
      <Image className={styles.avatar} src="/hifi/hero/alper.webp" width={33} height={33} priority unoptimized alt="" />
      <div className={styles.conversation}>
        <strong>Alper</strong>
        <p>Is it overkill to worry about GDPR before we even have users in the EU?</p>
        <div className={styles.reaction}>
          <Image src="/hifi/hero/eyes.webp" width={18} height={13} priority unoptimized alt="" />
          3
        </div>
        <div className={styles.thread}>
          <b>GDPR</b>
          <div className={styles.reply}>
            <Image src="/hifi/hero/lost.webp" width={12} height={12} priority unoptimized alt="" />
            <span>Lost</span>
            <p>Bake in consent toggles day one. Retrofitting…</p>
            <span>12m ago</span>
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
        {count ? <><strong>{count}</strong> online members</> : "Online members"}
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
            <Image className={styles.rail} src="/hifi/hero/servers.webp" width={46} height={316} priority unoptimized alt="" />
            <OnlineMembers count={count} />
            <Message />
            <div className={styles.channels}>
              {channels.map(([name, path]) => (
                <div className={styles.channel} key={name}>
                  <svg viewBox="0 0 24 24" fill="currentColor" width="25" height="25">
                    <path d={path} fillRule="evenodd" />
                  </svg>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </div>
        </HeroMotion>
      </div>
    </>
  );
}
