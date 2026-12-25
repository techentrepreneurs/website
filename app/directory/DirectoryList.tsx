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
  website_url: string | null;
  last_update: string | null;
  active: boolean;
  logo: string | null;
}

export function DirectoryList({ companies }: { companies: Company[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const results = companies.filter(({ name, website_url, description }) =>
    [name, website_url, description].some((field) => field?.toLowerCase().includes(term))
  );
  const total = results.length || companies.length;
  const count = `${total} ${total === 1 ? "company" : "companies"}`;

  return (
    <>
      <div className={inner.band}>
        <div className={`${inner.frame} ${styles.heading}`}>
          <div>
            <h1 className="ts-display">Company Directory</h1>
            <p className="ts-body" role="status">
              {term && results.length ? `${count} found` : `${count} from our Discord`}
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
        {!results.length && <p className={styles.empty} role="status">No companies found</p>}
        <CompanyGroup current companies={results.filter((company) => company.active)} />
        <CompanyGroup companies={results.filter((company) => !company.active)} />
      </div>
    </>
  );
}

function CompanyGroup({ current, companies }: { current?: boolean; companies: Company[] }) {
  if (!companies.length) return null;
  return (
    <section>
      <h2 className="ts-card-title" data-current={current}>{current ? "Building here now" : "Built here before"}</h2>
      <ul>
        {companies.map((company) => (
          <li key={company.id} className={styles.row}>
            <CompanyFavicon src={company.logo} name={company.name} />
            <h3 className="ts-card-title">
              <Link href={`/company/${createSlug(company.name)}`}>
                {company.name}
                <svg className={styles.chevron} width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="m7 4 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </h3>
            <p className={styles.description}>{company.description}</p>
            {company.last_update && (
              <div className={styles.updated}>
                <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="currentColor" />
                  <path d="M12 7v5l3 3" stroke="var(--ts-bg)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                <span>Last update<strong>{company.last_update}</strong></span>
              </div>
            )}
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
      </ul>
    </section>
  );
}
