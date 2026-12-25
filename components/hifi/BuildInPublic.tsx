import { OnlineMembers, ServerRail, getTiles } from "./DiscordScene";
import { getDiscordStats } from "./discordStats";
import { JoinLink } from "./SiteBrand";
import styles from "./BuildInPublic.module.css";
import { Words } from "./motion/Words";

// What a first update could say, typed into the reader's own empty channel.
const FIRST_POSTS = ["Day 1. Here’s what I’m building.", "Shipped the landing page tonight.", "First paying customer!"];

async function ChannelTiles() {
  const tiles = await getTiles();
  return (
    <div className={styles.channels}>
      {tiles.map(([name, icon]) => (
        <div key={name}>
          <i style={{ maskImage: "url(/hifi/hero/" + icon + ".svg)" }} />
          <span># {name}</span>
        </div>
      ))}
    </div>
  );
}

/** Discord's own first screen for a new channel, with the reader's name on it. */
function YourChannel() {
  return (
    <div className={styles.conversation}>
      <i className={styles.hash}>#</i>
      <strong>Welcome to #your-startup</strong>
      <p>This is the start of your channel.</p>
      <div className={styles.composer}>
        <i>+</i>
        <div>
          {FIRST_POSTS.map((line, n) => <span key={line} style={{ "--n": n } as React.CSSProperties}>{line}</span>)}
        </div>
      </div>
    </div>
  );
}

export async function BuildInPublic() {
  const stats = await getDiscordStats();
  return (
    <section id="build-in-public" className={styles.band} aria-labelledby="build-title" data-reveal="frame">
      <div className={styles.frame}>
        <div className={styles.heading}>
          <h2 id="build-title" className="ts-display" data-reveal="words"><Words text="Build in public." /><br /><Words text="With people who actually get it." from={3} /></h2>
          <JoinLink data-reveal="lift" data-reveal-delay="450" />
        </div>
        <div className={styles.window} aria-hidden="true" data-reveal="rise" data-reveal-delay="150">
          <ServerRail styles={styles} />
          <div>
            <YourChannel />
            <ChannelTiles />
          </div>
          <OnlineMembers styles={styles} count={stats?.online} rows={5} />
        </div>
      </div>
    </section>
  );
}
