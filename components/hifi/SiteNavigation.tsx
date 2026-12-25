"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { smoothScroller } from "./motion/Motion";
import styles from "./Site.module.css";

const links = [
  ["overview", "Overview"],
  ["features", "Features"],
  ["events", "Events"],
  ["success-stories", "Success Stories"],
  ["community", "How to Join"],
] as const;

// Root-relative so the links work from every route (/directory, /privacy, ...). Overview
// is the top of the page, so it opens there, with the header over the hero as drawn.
const href = (id: string) => `/#${id === "overview" ? "top" : id}`;

/** The directory is the site's one destination page beyond the home sections; it and every
    company page under it light up the Directory link. */
function useInDirectory() {
  const path = usePathname();
  return path === "/directory" || path.startsWith("/company/");
}

/** A quiet page link beside Join now (as Linear and Vercel set "Log in" beside "Sign up"). */
export function DirectoryLink() {
  const here = useInDirectory();
  return (
    <Link href="/directory" className={styles.directory} aria-current={here ? "page" : undefined}>
      Directory
    </Link>
  );
}

// How far the page scrolls before the header's bar becomes the floating island.
const STICK_AFTER = 24;

/** Track the same positions the browser (and Lenis) targets for fragment navigation:
    the page's scroll-padding-top (the floating bar) plus each section's scroll-margin-top.
    Also tells the header when the page has scrolled, so its bar can float. */
function useCurrentSection(inHeader: RefObject<HTMLElement | null>) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    // Layout is read at most once per frame, and each section's landing offset (the page's
    // scroll-padding plus its scroll-margin) only when the layout can change, not per scroll event.
    let offsets: [string, number][] = [];
    function measure() {
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      offsets = links.flatMap(([id]) => {
        const section = document.getElementById(id);
        return section ? [[id, padding + (parseFloat(getComputedStyle(section).scrollMarginTop) || 0)] as [string, number]] : [];
      });
    }
    function sync() {
      // The open phone menu keeps the bar floating, so the island and its panel read as one.
      const header = inHeader.current?.closest("header");
      header?.toggleAttribute("data-stuck", window.scrollY > STICK_AFTER || !!header?.hasAttribute("data-menu-open"));
      let active = document.getElementById("overview") ? "overview" : undefined;
      for (const [id, offset] of offsets) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= offset + 1) active = id;
      }
      setCurrent(active);
    }
    let frame = 0;
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        sync();
      });
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("ts-menu", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("ts-menu", sync);
    };
  }, [inHeader]);

  return current;
}

/** Hold the page still while the phone menu is open: Lenis stops, and the root stops
    scrolling (keeping its scrollbar gutter, so nothing shifts sideways). */
function lockPage(locked: boolean) {
  const root = document.documentElement;
  root.style.overflow = locked ? "hidden" : "";
  root.style.scrollbarGutter = locked ? "stable" : "";
  const lenis = smoothScroller();
  if (locked) lenis?.stop();
  else lenis?.start();
}

export function SiteNavigation({ hasEvents, hasStories, join }: { hasEvents: boolean; hasStories: boolean; join: ReactNode }) {
  const inDirectory = useInDirectory();
  const wrap = useRef<HTMLDivElement>(null);
  const current = useCurrentSection(wrap);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = wrap.current?.closest("header");
    header?.toggleAttribute("data-menu-open", open);
    window.dispatchEvent(new Event("ts-menu"));
    if (!open) return;
    lockPage(true);
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
        return;
      }
      // Keep Tab inside the open menu: the toggle, its links and Join now.
      if (event.key !== "Tab" || !wrap.current) return;
      const stops = [...wrap.current.querySelectorAll<HTMLElement>("button, a[href]")];
      const first = stops[0], last = stops[stops.length - 1];
      const at = document.activeElement;
      if (event.shiftKey && (at === first || !wrap.current.contains(at))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (at === last || !wrap.current.contains(at))) {
        event.preventDefault();
        first.focus();
      }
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
      lockPage(false);
    };
  }, [open]);

  // Picking from the open menu unlocks the page in the click's capture phase, before the
  // smooth scroller's anchor glide (Motion.tsx, a bubbling document listener) starts. Restarting
  // a stopped Lenis after the glide began resets it, which stranded the page a few hundred
  // pixels along instead of at the section.
  const pick = () => {
    lockPage(false);
    setOpen(false);
  };

  const visible = links.filter(([id]) =>
    (id !== "events" || hasEvents) && (id !== "success-stories" || hasStories),
  );
  const items = (onPick?: () => void) =>
    visible.map(([id, label]) => (
      <a
        key={id}
        href={href(id)}
        aria-current={current === id ? "location" : undefined}
        onClickCapture={onPick}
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
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
        <nav id="site-menu" className={styles.menu} aria-label="Menu" hidden={!open}>
          {items(pick)}
          <Link
            href="/directory"
            className={styles.menuPage}
            aria-current={inDirectory ? "page" : undefined}
            onClickCapture={pick}
          >
            Directory
          </Link>
          {/* The primary action closes the menu as the Discord invite opens in a new tab. */}
          <div className={styles.menuJoin} onClickCapture={pick}>
            {join}
          </div>
        </nav>
      </div>
    </>
  );
}
