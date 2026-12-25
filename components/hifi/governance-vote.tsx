"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Governance.module.css";

export function ReviewPanel({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = panel.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    element.classList.add(styles.reviewing, styles.waiting);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.remove(styles.waiting);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={panel} className={styles.panel} data-reveal="rise" aria-hidden="true">
      {children}
    </div>
  );
}
