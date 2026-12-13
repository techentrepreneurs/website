"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { CompanyFavicon } from "@/components/CompanyFavicon";
import type { ArchiveCompany } from "@/lib/archive/data";
import inner from "../inner.module.css";
import directory from "../directory/directory.module.css";
import styles from "./archive.module.css";
import { period } from "./format";

type Company = ArchiveCompany & { logo: string | null };
const SORTS = { recent: "Recent", active: "Most active", name: "A to Z" } as const;
type Sort = keyof typeof SORTS;

export function ArchiveList({ companies }: { companies: Company[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const term = query.trim().toLowerCase();

  const results = useMemo(() => {
    const found = companies.filter(({ name, description, owner, websiteUrl }) =>
      [name, description, owner, websiteUrl].some((field) => field.toLowerCase().includes(term))
    );
    if (sort === "active") return [...found].sort((a, b) => b.posts + b.replies - (a.posts + a.replies));
    if (sort === "name") return [...found].sort((a, b) => a.name.localeCompare(b.name));
    return [...found].sort((a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? ""));
  }, [companies, term, sort]);

  return (
    <>
      <div className={inner.band}>
        <div className={`${inner.frame} ${directory.heading}`}>
          <div>
            <h1 className="ts-display">Retired Companies</h1>
            <p className="ts-body">The full history of companies that once shared updates here.</p>
          </div>
          <div role="search" className={directory.search}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="6" stroke="currentColor" strokeWidth="1.6" />
              <path d="m13 13 4.5 4.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
            </svg>
            <input
              ref={input}
              type="search"
              aria-label="Search retired companies"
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
        <div className={styles.toolbar}>
          <span role="status">
            {results.length ? `${results.length} ${results.length === 1 ? "company" : "companies"}` : "No companies found"}
          </span>
          <div className={styles.sorts} role="group" aria-label="Sort">
            {(Object.keys(SORTS) as Sort[]).map((key) => (
              <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>
                {SORTS[key]}
              </button>
            ))}
          </div>
        </div>
        {results.length > 0 && (
          <ul>
            {results.map((company) => (
              <li key={company.id} className={styles.row}>
                <CompanyFavicon src={company.logo} name={company.name} />
                <div className={styles.rowText}>
                  <h2 className="ts-card-title">
                    <Link href={`/archive/${company.id}`}>{company.name}</Link>
                  </h2>
                  {company.description && <p>{company.description}</p>}
                </div>
                <span className={styles.period}>{period(company.firstAt, company.lastAt)}</span>
                <span className={styles.posts}>
                  {company.posts + company.replies}
                  <span>{company.posts + company.replies === 1 ? "message" : "messages"}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
