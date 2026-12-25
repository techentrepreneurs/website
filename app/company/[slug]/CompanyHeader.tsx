import Link from "next/link";
import { CompanyFavicon } from "@/components/CompanyFavicon";
import styles from "./company.module.css";

interface CompanyHeaderProps {
  name: string;
  description: string;
  websiteUrl: string | null;
  logo: string | null;
}

export function CompanyHeader({ name, description, websiteUrl, logo }: CompanyHeaderProps) {
  return (
    <div className={styles.profile}>
      <Link href="/directory" className={styles.back}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="M15 9H3m5.5-5.5L3 9l5.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        View All Companies
      </Link>
      <div className={styles.identity}>
        <CompanyFavicon src={logo} name={name} size={80} />
        <h1 className="ts-h2">{name}</h1>
      </div>
      <p className="ts-body">{description}</p>
      {websiteUrl && (
        <a className={styles.website} href={websiteUrl} target="_blank" rel="noopener noreferrer">
          Visit Website
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 15 15 5M5 5h10v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      )}
    </div>
  );
}
