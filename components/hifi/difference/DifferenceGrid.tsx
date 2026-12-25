"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "../Difference.module.css";

export function DifferenceGrid({ children }: { children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!grid.current || !("IntersectionObserver" in window)) return;

    const cards = grid.current.children;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const threshold = 0.15;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < threshold) continue;
        observer.unobserve(target);
        if (!reduced.matches) target.classList.add(styles.entered);
      }
    }, { threshold });

    // Don't replay past entrances when motion is turned back on.
    function clearEntrances() {
      for (const card of cards) card.classList.remove(styles.entered);
    }

    for (const card of cards) observer.observe(card);
    reduced.addEventListener("change", clearEntrances);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", clearEntrances);
    };
  }, []);

  return <div className={styles.grid} ref={grid}>{children}</div>;
}
