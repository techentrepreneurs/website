import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { companyLogo } from "@/app/profile-images";
import { CompanyFavicon } from "@/components/CompanyFavicon";
import company from "@/app/company/[slug]/company.module.css";
import { getCompany } from "@/lib/archive/data";
import { canRead } from "@/lib/archive/access";
import styles from "../archive.module.css";
import { period } from "../format";
import { MorePosts } from "./MorePosts";
import { PAGE, Posts } from "./Posts";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!(await canRead())) return {};
  const detail = await getCompany((await params).id);
  return detail ? { title: `${detail.company.name} | Retired Companies | Tech Startups` } : {};
}

export default async function ArchivedCompanyPage({ params }: Props) {
  const detail = await getCompany((await params).id);
  if (!detail) notFound();
  const { company: info, messages, people, labels } = detail;
  const logo = info.websiteUrl ? await companyLogo(info.websiteUrl) : null;

  const first = messages.slice(0, PAGE);

  return (
    <div className={company.layout}>
      <div className={company.profile}>
        <Link href="/archive" className={company.back}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M15 9H3m5.5-5.5L3 9l5.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          All Retired Companies
        </Link>
        <div className={company.identity}>
          <CompanyFavicon src={logo} name={info.name} size={80} />
          <h1 className="ts-h2">{info.name}</h1>
        </div>
        {info.description && <p className="ts-body">{info.description}</p>}
        <dl className={styles.facts}>
          <div><dt>Active</dt><dd>{period(info.firstAt, info.lastAt)}</dd></div>
          <div><dt>Posts</dt><dd>{info.posts}</dd></div>
          <div><dt>Replies</dt><dd>{info.replies}</dd></div>
          {info.owner && <div><dt>Founder</dt><dd>{info.owner}</dd></div>}
        </dl>
        {info.websiteUrl && (
          <a className={company.website} href={info.websiteUrl} target="_blank" rel="noopener noreferrer">
            Visit Website
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 15 15 5M5 5h10v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
      </div>

      <div className={styles.timeline}>
        <Posts channelId={info.id} messages={first} people={people} labels={labels} prevMonth={null} />
        {messages.length > PAGE && (
          <MorePosts channelId={info.id} offset={PAGE} prevMonth={first.at(-1)!.at} total={messages.length} />
        )}
      </div>
    </div>
  );
}
