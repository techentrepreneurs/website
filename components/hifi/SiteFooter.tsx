import { SiteLogo } from "./SiteBrand";
import styles from "./Site.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.row}>
        <SiteLogo />
        <p className={styles.credit}>
          Crafted by <a href="https://www.artasaka.com">Artasaka</a>, coded by{" "}
          <a href="https://x.com/alperortac">Alper</a> and <a href="https://willness.dev">Will</a>
        </p>
        <a href="/privacy">Privacy Policy</a>
      </div>
    </footer>
  );
}
