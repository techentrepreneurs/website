import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import { SiteHeader } from "@/components/hifi/SiteHeader";
import { env } from "@/lib/env";
import { notFoundMetadata } from "./metadata";
import inner from "./inner.module.css";
import styles from "./not-found.module.css";

export const metadata: Metadata = notFoundMetadata;

export default function NotFound() {
  return (
    <div className={inner.page}>
      <a className={inner.skip} href="#main">Skip to content</a>
      <div className={inner.nav}><SiteHeader /></div>
      <main id="main" tabIndex={-1} className={`${inner.main} ${styles.center}`}>
        <div className={inner.band}>
          <div className={`${inner.frame} ${styles.message}`}>
            <div className={styles.code} aria-hidden="true">4<span />4</div>
            <h1 className="ts-h2"><span className="sr-only">404: </span>Page not found</h1>
            <p className="ts-body">
              <span>Looking for a startup?</span> <a href={env.NEXT_PUBLIC_DISCORD_URL}>Ask us on Discord</a>.
            </p>
            <div className={styles.actions}>
              <Link href="/directory">Explore Directory</Link>
              <Link href="/">Go home</Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
