import { MessageBubble, OnlineMembers, ServerRail, channels } from "./DiscordScene";
import { env } from "@/lib/env";
import { getDiscordStats } from "./discordStats";
import shared from "./Builders.module.css";
import styles from "./BuildInPublic.module.css";

function ChannelTiles() {
  return (
    <div className={styles.channels}>
      {channels.map(([name, icon]) => (
        <div key={name}>
          <i style={{ maskImage: "url(/hifi/hero/" + icon + ".svg)" }} />
          <span># {name}</span>
        </div>
      ))}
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
        <div className={styles.window} aria-hidden="true">
          <ServerRail styles={styles} />
          <div>
            <div className={styles.conversation}>
              <MessageBubble styles={styles} />
              <MessageBubble styles={styles} />
            </div>
            <ChannelTiles />
          </div>
          <OnlineMembers styles={styles} count={stats?.online} rows={5} />
        </div>
      </div>
    </section>
  );
}
