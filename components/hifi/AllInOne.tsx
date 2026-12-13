import Image, { getImageProps } from "next/image";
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

export function AllInOne() {
  const alt = "Tech Startups on Discord, with channels for main chat, design, hiring and voice calls";
  const { props: mobile } = getImageProps({
    src: "/hifi/inside/discord-mobile.webp",
    width: 640,
    height: 1376,
    sizes: "(max-width: 440px) calc(100vw - 70px), 370px",
    alt,
  });

  return (
    <section className={styles.section}>
      <Connections />
      <div className={styles.light} aria-hidden="true" />
      <h2 className="ts-h2">All in One Place.</h2>
      <div className={styles.frame}>
        <picture>
          <source media="(max-width: 659px)" srcSet={mobile.srcSet ?? mobile.src} sizes={mobile.sizes} />
          <Image
            src="/hifi/inside/discord.webp"
            width={2010}
            height={1242}
            sizes="(max-width: 1021px) calc(100vw - 70px), 952px"
            unoptimized
            alt={alt}
          />
        </picture>
      </div>
    </section>
  );
}
