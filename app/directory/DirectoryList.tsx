"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CompanyFavicon } from "@/components/CompanyFavicon";
import { createSlug } from "@/lib/utils";
import inner from "../inner.module.css";
import styles from "./directory.module.css";

interface Company {
  id: string;
  name: string;
  description: string;
  website_url: string;
  subscriber_count: number;
  rank: number;
  logo: string | null;
}

export function DirectoryList({ companies }: { companies: Company[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const results = companies.filter(({ name, website_url, description }) =>
    [name, website_url, description].some((field) => field?.toLowerCase().includes(term))
  );

  return (
    <>
      <div className={inner.band}>
        <div className={`${inner.frame} ${styles.heading}`}>
          <div>
            <h1 className="ts-display">Company Directory</h1>
            <p className="ts-body">Discover companies building on Tech Startups</p>
          </div>
          <div role="search" className={styles.search}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="6" stroke="currentColor" strokeWidth="1.6" />
              <path d="m13 13 4.5 4.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
            </svg>
            <input
              ref={input}
              type="search"
              aria-label="Search companies"
              placeholder="Search companies"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => {
                setQuery("");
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
        <div className={results.length ? styles.columns : styles.empty}>
          {results.length > 0 && <span>Rank</span>}
          <span role="status">
            {results.length
              ? `${results.length} ${results.length === 1 ? "company" : "companies"}`
              : "No companies found"}
          </span>
          {results.length > 0 && <span>Subscribers</span>}
        </div>
        {results.length > 0 && (
          <ol>
            {results.map((company) => (
              <li key={company.id} value={company.rank} className={styles.row}>
                <CompanyFavicon src={company.logo} name={company.name} />
                <h2 className="ts-card-title">
                  <Link href={`/company/${createSlug(company.name)}`}>
                    {company.name}
                    <svg className={styles.chevron} width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                      <path d="m7 4 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </h2>
                <p className={styles.description}>{company.description}</p>
                <div className={styles.stats}>
                  <span className={styles.rank}>{company.rank}</span>
                  <span className={styles.count}>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                      <circle cx="7.5" cy="6.3" r="3" />
                      <path d="M1.5 16.4c.3-3.1 2.6-4.6 6-4.6s5.7 1.5 6 4.6M13 3.6a3 3 0 0 1 0 5.4m1.5 2.9c2.5.6 3.7 2.2 4 4.5" />
                    </svg>
                    {company.subscriber_count}
                    <span className={styles.label}>
                      {company.subscriber_count === 1 ? "subscriber" : "subscribers"}
                    </span>
                  </span>
                </div>
                {company.website_url && (
                  <a
                    className={styles.visit}
                    href={company.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${company.name} website`}
                  >
                    <span>Website</span>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M8 4H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-3M9 11l8-8m-6 0h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
