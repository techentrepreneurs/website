"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Site.module.css";

const links = [
  ["overview", "Overview"],
  ["features", "Features"],
  ["events", "Events"],
  ["success-stories", "Success Stories"],
  ["community", "Community"],
] as const;

// Root-relative so the links work from every route (/directory, /privacy, ...).
const href = (id: string) => `/#${id}`;

/** The last section whose top has crossed the reading line below the header. */
function useCurrentSection() {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    function sync() {
      const line = Math.min(160, window.innerHeight * 0.3);
      let active: string | undefined;
      for (const [id] of links) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) active = id;
      }
      setCurrent(active);
    }

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return current;
}

export function SiteNavigation() {
  const current = useCurrentSection();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    }
    function onPointer(event: PointerEvent) {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    }
    const wide = window.matchMedia("(min-width: 861px)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const items = (onPick?: () => void) =>
    links.map(([id, label]) => (
      <a
        key={id}
        href={href(id)}
        aria-current={current === id ? "location" : undefined}
        onClick={onPick}
      >
        {label}
      </a>
    ));

  return (
    <>
      <nav className={styles.links} aria-label="Main">
        {items()}
      </nav>
      <div ref={wrap} className={styles.menuWrap}>
        <button
          ref={toggle}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true" />
        </button>
        <nav id="site-menu" className={styles.menu} aria-label="Menu" hidden={!open}>
          {items(() => setOpen(false))}
        </nav>
      </div>
    </>
  );
}
