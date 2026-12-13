import Link from "next/link";
import { archiveAccess } from "@/lib/archive/access";
import { SiteLogo } from "./SiteBrand";
import styles from "./Site.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.row}>
        <SiteLogo />
        {/* Live-site attribution, kept as the one addition to the Figma footer. */}
        <p className={styles.credit}>
          Crafted by <a href="https://www.artasaka.com" target="_blank" rel="noopener noreferrer">Artasaka</a>, coded by{" "}
          <a href="https://jcodesmore.com" target="_blank" rel="noopener noreferrer">Jonathan</a>
        </p>
        <div className={styles.footerLinks}>
          <Link className={styles.directory} href="/directory">Directory</Link>
          {archiveAccess() !== "off" && <Link className={styles.directory} href="/archive">Retired</Link>}
          <Link className={styles.privacy} href="/privacy">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
}
