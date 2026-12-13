import { getDiscordStats } from "./discordStats";
import { HeroPanel } from "./HeroPanel";
import { JoinLink } from "./SiteBrand";
import styles from "./Hero.module.css";

const HERO_COPY = {
  headline: "Build in Public. \nNot Alone.",
  subline: "A private space for early-stage founders to connect, ship, and grow.",
} as const;

export async function Hero() {
  const stats = await getDiscordStats();
  return (
    <section id="overview" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.stage}>
        <div className={styles.copy}>
          <h1 id="hero-title" className="ts-display">
            {HERO_COPY.headline}
          </h1>
          <p className="ts-body">{HERO_COPY.subline}</p>
          <JoinLink />
        </div>
        <HeroPanel online={stats?.online ?? null} />
      </div>
    </section>
  );
}
