import { getDiscordStats } from "./discordStats";
import { HeroPanel } from "./HeroPanel";
import { JoinLink } from "./SiteBrand";
import styles from "./Hero.module.css";

const HERO_COPY = {
  headline: ["Built for builders,", "chosen by builders."],
  subline: "A private space for founders to connect, ship, and grow.",
} as const;

export async function Hero() {
  const stats = await getDiscordStats();
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.stage}>
        <div className={styles.copy}>
          <h1 id="hero-title" className="ts-display">
            {HERO_COPY.headline[0]}<br />{HERO_COPY.headline[1]}
          </h1>
          <p className="ts-body">{HERO_COPY.subline}</p>
          <JoinLink />
        </div>
        <HeroPanel online={stats?.online ?? null} />
      </div>
    </section>
  );
}
