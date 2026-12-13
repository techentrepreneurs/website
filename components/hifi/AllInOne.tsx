import Image from "next/image";
import { getDiscordStats } from "./discordStats";
import styles from "./AllInOne.module.css";
import { Words } from "./motion/Words";

function Connections() {
  return (
    <svg className={styles.lines} viewBox="0 0 1093 194" preserveAspectRatio="none" aria-hidden="true" fill="none" data-reveal="draw">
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
        <path pathLength={1} d="M164 0v44a31 31 0 0 0 31 31h271a31 31 0 0 1 31 31v88" />
        <path pathLength={1} d="M929 0v42a31 31 0 0 1-31 31H627a31 31 0 0 0-31 31v90" />
      </g>
      <path pathLength={1} d="M546 0l1 194" stroke="url(#inside-centre)" style={{ "--draw-at": "350ms" } as React.CSSProperties} />
    </svg>
  );
}

export async function AllInOne() {
  const stats = await getDiscordStats();
  const alt = "Tech Startups on Discord, with channels for main chat, design, hiring and voice calls";

  return (
    <section id="allinone" className={styles.section} data-reveal-stage>
      <Connections />
      <div className={styles.light} aria-hidden="true" data-light />
      <h2 className="ts-h2" data-reveal="words"><Words text="All in One Place." /></h2>
      <div className={styles.frame} data-reveal="window">
        <picture>
          <source
            media="(max-width: 939px)"
            srcSet="/hifi/inside/discord-mobile-640.webp 640w, /hifi/inside/discord-mobile.webp 1290w"
            sizes="(max-width: 440px) calc(100vw - 70px), 370px"
          />
          {/* Shown at most 952px wide: standard screens take the 1000px file (81KB, not 267KB). */}
          <source
            srcSet="/hifi/inside/discord-1000.webp 1000w, /hifi/inside/discord.webp 2010w"
            sizes="(max-width: 1021px) calc(100vw - 70px), 952px"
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
        {/* Mask the old totals even if Discord is unavailable. */}
        <svg className={styles.desktopCount} viewBox="0 0 2010 1242" aria-hidden="true">
          <rect x={stats ? 1821 : 1806} y="1083" width="64" height="17" fill="#070709" />
          {stats && (
            <text x="1822" y="1096" fill="#7b7c83" fontSize="13.2" fontWeight="430">
              {stats.online.toLocaleString("en-US")}
            </text>
          )}
        </svg>
        <svg className={styles.phoneCount} viewBox="0 0 640 1376" aria-hidden="true">
          <rect x="128" y="144" width="126" height="22" fill="#0f1014" />
          <text x="131" y="160" fill="#85858f" fontSize="15.5" letterSpacing="-.75">
            {stats ? `${stats.members} Members` : "Members"}
          </text>
        </svg>
      </div>
    </section>
  );
}
