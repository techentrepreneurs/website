import { JoinLink } from "./SiteBrand";
import styles from "./Site.module.css";
import { Words } from "./motion/Words";

const JOIN_COPY = {
  heading: "You in?",
  subline: "Drop your intro. The rest is up to the community.",
} as const;

export function JoinCta() {
  return (
    <section id="join" className={styles.cta} aria-labelledby="join-heading">
      <div className={styles.row}>
        <div>
          <h2 id="join-heading" className="ts-display" data-reveal="words"><Words text={JOIN_COPY.heading} /></h2>
          <p className="ts-body" data-reveal="lift" data-reveal-delay="200">{JOIN_COPY.subline}</p>
        </div>
        <JoinLink wide data-reveal="lift" data-reveal-delay="350" />
      </div>
    </section>
  );
}
