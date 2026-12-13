import { JoinLink, SiteLogo } from "./SiteBrand";
import { SiteNavigation } from "./SiteNavigation";
import styles from "./Site.module.css";

export function SiteHeader() {
  return (
    <header id="top" className={styles.header}>
      <div className={styles.bar}>
        <SiteLogo priority />
        <SiteNavigation />
        <JoinLink />
      </div>
    </header>
  );
}
