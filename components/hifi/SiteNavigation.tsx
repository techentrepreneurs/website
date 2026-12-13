"use client";

import { useEffect, useState } from "react";
import styles from "./Site.module.css";

const links = [
  ["overview", "Overview"],
  ["features", "Features"],
  ["events", "Events"],
  ["success-stories", "Success Stories"],
  ["community", "Community"],
] as const;

export function SiteNavigation() {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id));

    function syncLocation() {
      const active = sections.find((section) => {
        if (!section) return false;
        const { top, bottom } = section.getBoundingClientRect();
        return top <= 1 && bottom > 1;
      });
      setCurrent(active?.id);
    }

    syncLocation();
    window.addEventListener("scroll", syncLocation, { passive: true });
    window.addEventListener("resize", syncLocation);
    return () => {
      window.removeEventListener("scroll", syncLocation);
      window.removeEventListener("resize", syncLocation);
    };
  }, []);

  return (
    <nav className={styles.links} aria-label="Main">
      {links.map(([id, label]) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? "location" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}
