import { getEvents } from "./Events";
import { JoinLink, SiteLogo } from "./SiteBrand";
import { DirectoryLink, SiteNavigation } from "./SiteNavigation";
import { STORIES } from "./SuccessStories";
import styles from "./Site.module.css";

export async function SiteHeader() {
  const events = await getEvents();
  return (
    <header id="top" className={styles.header}>
      {/* The drop-in intro sits on the bar, not the fixed dock, so it never touches the glass. */}
      <div className={styles.dock}>
        <div className={styles.bar} data-intro="rise" style={{ "--from-y": "-10px" } as React.CSSProperties}>
          <SiteLogo priority />
          <SiteNavigation hasEvents={events.length > 0} hasStories={STORIES.length > 0} join={<JoinLink wide />} />
          <div className={styles.actions}>
            <DirectoryLink />
            <JoinLink />
          </div>
        </div>
      </div>
    </header>
  );
}
