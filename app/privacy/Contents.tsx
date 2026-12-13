"use client";

import { useEffect, useState } from "react";
import styles from "./privacy.module.css";

export function Contents({ sections }: { sections: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const headings = Object.keys(sections).map((id) => document.getElementById(id)!);
    function trackSection() {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const target = headings.find((heading) => `#${heading.id}` === window.location.hash);
      if (bottom) {
        // The last few anchors can share the same maximum scroll position.
        setActive(target && target.getBoundingClientRect().top >= 100
          ? target.id
          : headings[headings.length - 1].id);
      } else {
        const current = headings.filter((heading) => heading.getBoundingClientRect().top <= 135);
        setActive(current.at(-1)?.id ?? headings[0].id);
      }
    }

    trackSection();
    window.addEventListener("scroll", trackSection);
    window.addEventListener("hashchange", trackSection);
    return () => {
      window.removeEventListener("scroll", trackSection);
      window.removeEventListener("hashchange", trackSection);
    };
  }, [sections]);

  return (
    <nav className={styles.contents} aria-label="Table of contents">
      <button type="button" aria-expanded={open} aria-controls="sections" onClick={() => setOpen(!open)}>
        Table of contents
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="m4 7 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <ol id="sections">
        {Object.entries(sections).map(([id, title]) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => setOpen(false)}>
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
