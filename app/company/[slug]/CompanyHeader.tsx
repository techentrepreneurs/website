import { Activity, history, posting } from "./Activity";
import Link from "next/link";
import { AuthorAvatar, CompanyFavicon } from "@/components/CompanyFavicon";
import type { Project } from "@/lib/hifi/builders";
import styles from "./company.module.css";

interface CompanyHeaderProps {
  project: Project;
  website: string | null;
  logo: string | null;
  showBuilder: boolean;
  /** The page with the whole log leads back to the company rather than the directory. */
  all?: boolean;
}

export function CompanyHeader({ project, website, logo, showBuilder, all }: CompanyHeaderProps) {
  const { name, description, builder } = project;
  return (
    <div className={styles.profile}>
      <Link href={all ? `/company/${project.slug}` : "/directory"} className={styles.back}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="M15 9H3m5.5-5.5L3 9l5.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {all ? name : "Company Directory"}
      </Link>
      <div className={styles.identity}>
        {logo && <CompanyFavicon src={logo} name={name} size={64} />}
        <h1 className="ts-h2">{name}</h1>
      </div>
      {description && <p className="ts-body">{description}</p>}
      {showBuilder && <div className={styles.builder}>
        <AuthorAvatar src={builder.avatar} name={builder.name} />
        <div>
          <p>{builder.name}</p>
          <p>{history(project)}</p>
        </div>
        {posting(project) && <Activity monthly={project.monthly} />}
      </div>}
      {website && (
        <a className={styles.website} href={website} target="_blank" rel="noopener noreferrer">
          Visit Website
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 15 15 5M5 5h10v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      )}
    </div>
  );
}
