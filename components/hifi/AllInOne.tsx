import Image from "next/image";
import { getDiscordStats } from "./InsideStats";
import styles from "./AllInOne.module.css";

function Connections() {
  return (
    <svg className={styles.lines} viewBox="0 0 1093 194" preserveAspectRatio="none" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="inside-side">
          <stop offset=".31" stopColor="white" stopOpacity=".06" />
          <stop offset=".5" stopColor="white" stopOpacity=".445" />
          <stop offset=".69" stopColor="white" stopOpacity=".06" />
        </linearGradient>
        <linearGradient id="inside-centre" x2="0" y2="1">
          <stop offset=".21" stopColor="white" stopOpacity=".06" />
          <stop offset=".38" stopColor="white" stopOpacity=".445" />
          <stop offset=".55" stopColor="white" stopOpacity=".06" />
        </linearGradient>
      </defs>
      <g stroke="url(#inside-side)">
        <path d="M164 0v44a31 31 0 0 0 31 31h271a31 31 0 0 1 31 31v88" />
        <path d="M929 0v42a31 31 0 0 1-31 31H627a31 31 0 0 0-31 31v90" />
      </g>
      <path d="M546 0l1 194" stroke="url(#inside-centre)" />
    </svg>
  );
}

export async function AllInOne() {
  const stats = await getDiscordStats();
  const alt = "Tech Startups on Discord, with channels for main chat, design, hiring and voice calls";

  return (
    <section className={styles.section}>
      <Connections />
      <div className={styles.light} aria-hidden="true" />
      <h2 className="ts-h2">All in One Place.</h2>
      <div className={styles.frame}>
        <picture>
          <source
            media="(max-width: 659px)"
            srcSet="/hifi/inside/discord-mobile-640.webp 640w, /hifi/inside/discord-mobile.webp 1290w"
            sizes="(max-width: 440px) calc(100vw - 70px), 370px"
          />
          <Image
            src="/hifi/inside/discord.webp"
            width={2010}
            height={1242}
            sizes="(max-width: 1021px) calc(100vw - 70px), 952px"
            unoptimized
            alt={alt}
          />
        </picture>
        {/* Replace only the digits, in the original screenshots' coordinate systems. */}
        {stats && (
          <>
            <svg className={styles.desktopCount} viewBox="0 0 2010 1242" aria-hidden="true">
              <rect x="1821" y="1083" width="32" height="17" fill="#070709" />
              <text x="1822" y="1096" fill="#7b7c83" fontSize="13.2" fontWeight="430">
                {stats.online.toLocaleString("en-US")}
              </text>
            </svg>
            <svg className={styles.phoneCount} viewBox="0 0 640 1376" aria-hidden="true">
              <rect x="128" y="144" width="46" height="22" fill="#0f1014" />
              <text x="171" y="160" fill="#85858f" fontSize="16.5" letterSpacing="-.5" textAnchor="end">
                {stats.members.toLocaleString("en-US")}
              </text>
            </svg>
          </>
        )}
      </div>
    </section>
  );
}
