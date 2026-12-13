import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/hifi/SiteHeader";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import inner from "@/app/inner.module.css";
import { archiveAccess, canRead } from "@/lib/archive/access";
import styles from "./archive.module.css";

export const metadata: Metadata = {
  title: "Retired Companies | Tech Startups",
  description: "The full history of companies that once shared updates in Tech Startups.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ArchiveLayout({ children }: { children: React.ReactNode }) {
  if (archiveAccess() === "off") notFound();
  const allowed = await canRead();

  return (
    <div className={inner.page}>
      <div className={inner.nav}><SiteHeader /></div>
      <main className={inner.main}>
        {allowed ? children : (
          <div className={styles.gate}>
            <h1 className="ts-h2">Members only</h1>
            <p className="ts-body">The archive of retired companies is open to verified members of the server.</p>
            {/* A full page load: sign-in is a redirect to Discord, not a page. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className={styles.signin} href="/archive/signin">Sign in with Discord</a>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
