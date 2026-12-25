import { JoinLink } from "./SiteBrand";
import styles from "./Site.module.css";
import { Words } from "./motion/Words";

export function JoinCta() {
  return (
    <section id="join" className={styles.cta} aria-labelledby="join-heading">
      <div className={styles.row}>
        <div>
          <h2 id="join-heading" className="ts-display" data-reveal="words"><Words text="You in?" /></h2>
          <p className="ts-body" data-reveal="lift">Drop your intro. A moderator reads every one.</p>
        </div>
        <div data-reveal="lift"><JoinLink wide /></div>
      </div>
    </section>
  );
}
