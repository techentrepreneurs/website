import { JoinLink } from "./SiteBrand";
import styles from "./Site.module.css";

export function JoinCta() {
  return (
    <section id="join" className={styles.cta} aria-labelledby="join-heading">
      <div className={styles.row}>
        <div>
          <h2 id="join-heading" className="ts-display">You in?</h2>
          <p className="ts-body">Drop your intro. The rest is up to the community.</p>
        </div>
        <JoinLink wide />
      </div>
    </section>
  );
}
