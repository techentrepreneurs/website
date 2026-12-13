import { JoinLink } from "./SiteBrand";
import styles from "./Site.module.css";

const JOIN_COPY = {
  heading: "You in?",
  subline: "Drop your intro. The rest is up to the community.",
} as const;

export function JoinCta() {
  return (
    <section id="join" className={styles.cta} aria-labelledby="join-heading">
      <div className={styles.row}>
        <div>
          <h2 id="join-heading" className="ts-display">{JOIN_COPY.heading}</h2>
          <p className="ts-body">{JOIN_COPY.subline}</p>
        </div>
        <JoinLink wide />
      </div>
    </section>
  );
}
