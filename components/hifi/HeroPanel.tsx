import { MessageBubble, OnlineMembers, ServerRail, channels } from "./DiscordScene";
import { HeroMotion } from "./HeroMotion";
import styles from "./Hero.module.css";

export function HeroPanel({ online }: { online: number | null }) {
  const count = online?.toLocaleString("en-US") ?? null;

  return (
    <>
      {count && <span className="sr-only">{count} members online on Discord</span>}
      <div className={styles.scene} aria-hidden="true" data-intro="panel" style={{ "--at": "260ms" } as React.CSSProperties}>
        <HeroMotion>
          <div className={styles.panel}>
            <ServerRail styles={styles} />
            <OnlineMembers styles={styles} count={online ?? undefined} priority />
            <MessageBubble styles={styles} priority />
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
