import Image from "next/image";
import Link from "next/link";
import { env } from "@/lib/env";
import styles from "./Site.module.css";

export function SiteLogo({ priority = false }: { priority?: boolean }) {
  return (
    <Link className={styles.logo} href="/" aria-label="Tech Startups home">
      <Image src="/hifi/hero/logo.svg" alt="Tech Startups" width={159} height={18} priority={priority} />
    </Link>
  );
}

export function JoinLink({ wide = false }: { wide?: boolean }) {
  return (
    <a
      href={env.NEXT_PUBLIC_DISCORD_URL}
      aria-label="Join now on Discord, opens in a new tab"
      target="_blank"
      rel="noopener noreferrer"
      className={wide ? styles.wide : styles.join}
    >
      Join now
    </a>
  );
}
