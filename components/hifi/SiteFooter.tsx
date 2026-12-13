import { SiteLogo } from "./SiteBrand";
import styles from "./Site.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.row}>
        <SiteLogo />
        <a href="/privacy">Privacy Policy</a>
      </div>
    </footer>
  );
}
