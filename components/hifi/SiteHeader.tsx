import { getEvents } from "./Events";
import { JoinLink, SiteLogo } from "./SiteBrand";
import { SiteNavigation } from "./SiteNavigation";
import { STORIES } from "./SuccessStories";
import styles from "./Site.module.css";

export async function SiteHeader() {
  const events = await getEvents();
  return (
    <header id="top" className={styles.header}>
      <div className={styles.bar} data-intro="rise" style={{ "--from-y": "-10px" } as React.CSSProperties}>
        <SiteLogo priority />
        <SiteNavigation hasEvents={events.length > 0} hasStories={STORIES.length > 0} />
        <JoinLink />
      </div>
    </header>
  );
}
