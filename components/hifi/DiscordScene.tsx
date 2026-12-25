import type { CSSProperties } from "react";
import Image from "next/image";
import { getRooms, shortDate, type Post } from "@/lib/hifi/rooms";
import scene from "./DiscordScene.module.css";

// The tilted hero and the grid band use different scales of the same Discord scene.
type SceneProps = { styles: Record<string, string> };

const TILES = [
  ["main", "majesticons--chat"],
  ["builder-updates", "streamline--startup-solid"],
  ["be-a-builder", "ant-design--code-filled"],
  ["useful-resources", "tabler--file-filled"],
];

/** The drawn rooms that exist in the server today, so a renamed one drops out by itself. */
export async function getTiles() {
  const names = (await getRooms()).flatMap(({ rooms }) => rooms).map(({ name }) => name.replace(/^-/, ""));
  return TILES.filter(([name]) => names.includes(name));
}

/** Which of the drawn pictures (0 to 15) or server icons (0 to 7) to show. */
const pick = (n: number) => ({ "--n": n }) as CSSProperties;

export function ServerRail({ styles }: SceneProps) {
  return (
    <div className={styles.rail} aria-hidden="true">
      <div className={styles.discord}><span>1</span></div>
      <div className={scene.server} style={pick(0)} />
      <div className={styles.globe}>
        <span>
          <svg width="1.24em" height="1.02em" viewBox="0 0 11 9" fill="white">
            <rect width="11" height="7" rx="1" />
            <path d="M4 7h3v1h1v1H3V8h1Z" />
          </svg>
        </span>
      </div>
      {[1, 4, 3].map((n) => <div key={n} className={scene.server} style={pick(n)} />)}
    </div>
  );
}

/** Members stay unnamed: a drawn picture, and a name blurred the way people blur a screenshot. */
export function Face({ n, className = "" }: { n: number; className?: string }) {
  return <i className={`${scene.face} ${className}`} style={pick(n)} />;
}

export function BlurredName({ n }: { n: number }) {
  return <b className={scene.name} style={{ "--w": `${[4.6, 6.2, 3.8, 5.4, 4.2, 5.9][n % 6]}em` } as CSSProperties} />;
}

/** Alper's own words from his December 15 update, which is public on the site, and the newest
    update from another builder. */
export function MessageBubble({ styles, latest, hearts }: SceneProps & { latest?: Post; hearts: number | null }) {
  return (
    <div className={styles.bubble}>
      <Image className={styles.avatar} src="/hifi/hero/alper.webp" width={33} height={33} priority unoptimized alt="" />
      <div className={styles.content}>
        <strong>Alper <time>Dec 15, 2026</time></strong>
        <p>I had dozens of failed side projects before I started and swore to myself to release whatever i’ll have coded the next weekend. That forced me to focus on the essentials. And it worked.</p>
        {hearts && (
          <div className={styles.reaction}>
            <svg viewBox="0 0 36 36" aria-hidden="true"><use href="/hifi/discord/sprite.svg#e2764" /></svg>{hearts}
          </div>
        )}
        {latest && (
          <div className={styles.thread}>
            <b>{latest.title}</b>
            <div className={styles.reply}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={latest.avatar} width={12} height={12} alt="" />
              <span>{latest.author}</span>
              <span>in #{latest.channel}</span>
              <time dateTime={latest.date}>{shortDate(latest.date)}</time>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function OnlineLabel({ count }: { count?: number }) {
  return <span>{count !== undefined && <strong>{count.toLocaleString("en-US")} </strong>}online members</span>;
}

export function OnlineMembers({ styles, count, rows = 4 }: SceneProps & { count?: number; rows?: number }) {
  return (
    <div className={styles.members}>
      <div className={styles.online}>
        <OnlineLabel count={count} />
      </div>
      <div className={styles.people}>
        {[8, 0, 9, 3, 2].slice(0, rows).map((face, row) => (
          <div className={styles.member} key={face}>
            <span><Face n={face} /></span>
            <BlurredName n={row} />
          </div>
        ))}
      </div>
    </div>
  );
}
