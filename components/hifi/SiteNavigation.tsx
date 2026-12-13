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

/** Track the same positions the browser targets for fragment navigation. */
function useCurrentSection() {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    function sync() {
      let active = document.getElementById("overview") ? "overview" : undefined;
      for (const [id] of links) {
        const section = document.getElementById(id);
        if (!section) continue;
        const offset = parseFloat(getComputedStyle(section).scrollMarginTop);
        if (section.getBoundingClientRect().top <= offset + 1) active = id;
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

export function SiteNavigation({ hasEvents, hasStories }: { hasEvents: boolean; hasStories: boolean }) {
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

  const visible = links.filter(([id]) =>
    (id !== "events" || hasEvents) && (id !== "success-stories" || hasStories),
  );
  const items = (onPick?: () => void) =>
    visible.map(([id, label]) => (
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
          Menu
        </button>
        <nav id="site-menu" className={styles.menu} aria-label="Menu" hidden={!open}>
          {items(() => setOpen(false))}
        </nav>
      </div>
    </>
  );
}
