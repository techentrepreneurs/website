"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { AuthorAvatar, CompanyFavicon } from "@/components/CompanyFavicon";
import inner from "../inner.module.css";
import styles from "./directory.module.css";

interface Company {
  slug: string;
  name: string;
  description: string;
  line: string;
  builder: { name: string; avatar: string | null };
  /** The builder's channel is open on the server today. */
  open: boolean;
  /** What their latest update says, and when they posted it. */
  headline: string;
  date: string;
  updates: number;
  website: string | null;
  logo: string | null;
}

export function DirectoryList({ companies }: { companies: Company[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  // Keep a filter with its directory history entry, not on the next visit.
  // Someone on a slow phone may have typed before the page was ready.
  useLayoutEffect(() => filter(history.state?.directoryQuery || input.current!.value), []);

  function filter(value: string) {
    setQuery(value);
    history.replaceState({ ...history.state, directoryQuery: value }, "");
  }

  const term = query.trim().toLowerCase();
  const results = companies.filter(({ name, website, description, builder }) =>
    [name, website, description, builder.name].some((field) => field?.toLowerCase().includes(term))
  );
  const total = results.length;
  const count = `${total} ${total === 1 ? "company" : "companies"}`;

  return (
    <>
      <div className={inner.band}>
        <div className={`${inner.frame} ${styles.heading}`}>
          <div>
            <h1 className="ts-display">Company Directory</h1>
            <p className="ts-body" role="status">
              {term ? results.length ? `${count} found` : "No companies found" : `${count} from our Discord`}
            </p>
          </div>
          <div role="search" className={styles.search}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="6" stroke="currentColor" strokeWidth="1.6" />
              <path d="m13 13 4.5 4.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
            </svg>
            <input
              ref={input}
              type="search"
              aria-label="Search companies or builders"
              placeholder="Companies or builders"
              value={query}
              onChange={(event) => filter(event.target.value)}
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => {
                filter("");
                input.current?.focus();
              }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="m3 3 10 10M3 13 13 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={styles.list}>
        {!results.length && term && (
          <button type="button" className={styles.reset} onClick={() => {
            filter("");
            input.current?.focus();
          }}>Show all companies</button>
        )}
        <Group title="Building here now" live companies={results.filter(({ open }) => open)} />
        <Group title="Built here before" companies={results.filter(({ open }) => !open)} />
      </div>
    </>
  );
}

function Group({ title, live, companies }: { title: string; live?: boolean; companies: Company[] }) {
  if (!companies.length) return null;
  return (
    <section>
      <h2 className="ts-card-title" data-live={live}>{title}</h2>
      <ul className={live ? styles.now : styles.before}>
        {companies.map((company) => live
          ? <Builder key={company.slug} {...company} />
          : <Past key={company.slug} {...company} />)}
      </ul>
    </section>
  );
}

function Builder({ slug, name, line, builder, headline, date, website, updates }: Company) {
  return (
    <li className={styles.card}>
      <div className={styles.top}>
        <AuthorAvatar src={builder.avatar} name={builder.name} size={50} />
        <div>
          <h3 className="ts-card-title"><Link href={`/company/${slug}`}>{name}</Link></h3>
          <p>{builder.name !== name && <span>{builder.name}</span>}{updates} {updates === 1 ? "update" : "updates"}</p>
        </div>
        {website && <Visit href={website} name={name} />}
      </div>
      {line && <p className={styles.line}>{line}</p>}
      <div className={styles.latest}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none">
          <path d="M7 15.5 3 18V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6.5a3 3 0 0 1-3 3H7ZM7 7.5h6m-6 4h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <p>{headline || "Latest update"}</p>
        <time>{date}</time>
      </div>
    </li>
  );
}

function Past({ slug, name, line, builder, date, website, logo }: Company) {
  return (
    <li className={styles.row}>
      <CompanyFavicon src={logo} name={name} size={48} />
      <div className={styles.about}>
        <h3><Link href={`/company/${slug}`}>{name}</Link></h3>
        {line && <p>{line}</p>}
      </div>
      <p className={styles.by}>{builder.name !== name && builder.name}</p>
      <time>{date}</time>
      {website && <Visit href={website} name={name} />}
      <svg className={styles.chevron} width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="m7 4 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </li>
  );
}

function Visit({ href, name }: { href: string; name: string }) {
  return (
    <a className={styles.visit} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${name} website`}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M8 4H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-3M9 11l8-8m-6 0h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
