import { getHearts, getPosts } from "@/lib/hifi/rooms";
import { MessageBubble, OnlineMembers, ServerRail, getTiles } from "./DiscordScene";
import { HeroMotion } from "./HeroMotion";
import styles from "./Hero.module.css";

export async function HeroPanel({ online }: { online: number | null }) {
  const [posts, hearts, tiles] = await Promise.all([getPosts(), getHearts(), getTiles()]);
  const count = online?.toLocaleString("en-US") ?? null;

  return (
    <>
      {count && <span className="sr-only">{count} members online on Discord</span>}
      <div className={styles.scene} aria-hidden="true" data-intro="panel" style={{ "--at": "260ms" } as React.CSSProperties}>
        <HeroMotion>
          <div className={styles.panel}>
            <ServerRail styles={styles} />
            <OnlineMembers styles={styles} count={online ?? undefined} />
            <MessageBubble styles={styles} hearts={hearts} latest={posts.find(({ author }) => author !== "Alper")} />
            <div className={styles.channels}>
              {tiles.map(([name, icon]) => (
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
