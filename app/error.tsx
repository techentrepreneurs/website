"use client";

import Link from "next/link";
import { JoinLink, SiteLogo } from "@/components/hifi/SiteBrand";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import site from "@/components/hifi/Site.module.css";
import { env } from "@/lib/env";
import inner from "./inner.module.css";
import styles from "./not-found.module.css";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className={inner.page}>
      <a className={inner.skip} href="#main">Skip to content</a>
      <header className={site.header}>
        <div className={site.bar}>
          <SiteLogo priority />
          <JoinLink />
        </div>
      </header>
      <main id="main" tabIndex={-1} className={`${inner.main} ${styles.center}`}>
        <div className={inner.band}>
          <div className={`${inner.frame} ${styles.message}`}>
            <h1 className="ts-display">We couldn’t load this page</h1>
            <p className="ts-body">
              The problem is on our end. You can still <a href={env.NEXT_PUBLIC_DISCORD_URL}>reach us on Discord</a>.
            </p>
            <div className={styles.actions}>
              <button type="button" onClick={reset}>Try again</button>
              <Link href="/">Go home</Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
