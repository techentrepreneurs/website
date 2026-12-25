import { DiscordWindow } from "./DiscordWindow";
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

export function AllInOne() {
  return (
    <section id="allinone" className={styles.section} data-reveal-stage aria-labelledby="allinone-title">
      <Connections />
      <div className={styles.light} aria-hidden="true" data-light />
      <h2 id="allinone-title" className="ts-h2" data-reveal="words"><Words text="All in One Place." /></h2>
      <div className={styles.frame} data-reveal="window">
        <DiscordWindow />
      </div>
    </section>
  );
}
